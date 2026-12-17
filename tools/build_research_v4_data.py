#!/usr/bin/env python3
"""Build the disclosure-reviewed public Overload v4 data layer from the research ZIP.

Usage: python tools/build_research_v4_data.py /path/to/Overload_research_v4.zip
Requires numpy and scipy, which are used by the research notebook.
Only aggregate results are serialized; interview IDs and row-level outputs are never written.
"""
from __future__ import annotations
import argparse, csv, io, json, zipfile
from collections import defaultdict
from pathlib import Path
import numpy as np
from scipy import stats

LABELS = {
    'sleep_disruption': 'Нарушение сна',
    'concentration_decline': 'Снижение концентрации',
    'rest_interrupted': 'Прерывание отдыха',
    'stress_or_tension': 'Стресс или напряжение',
    'recovery_practices_used': 'Практики восстановления',
    'regular_planned_breaks': 'Регулярные плановые паузы',
}
SCENARIOS = {'lower': '00000', 'mid': 'mid', 'upper': '11111'}


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument('archive', type=Path, help='Overload research v4 ZIP archive')
    parser.add_argument('--output', type=Path, default=Path(__file__).resolve().parents[1] / 'research-v4-data.js')
    args = parser.parse_args()
    with zipfile.ZipFile(args.archive) as zf:
        names = set(zf.namelist())
        def read_csv(folder: str, name: str) -> list[dict[str, str]]:
            path = f'Research/{folder}/{name}.csv'
            if path not in names:
                raise FileNotFoundError(path)
            with zf.open(path) as raw:
                return list(csv.DictReader(io.TextIOWrapper(raw, encoding='utf-8-sig', newline='')))

        sources = read_csv('results', 'sources')
        contexts = read_csv('results', 'contexts')
        profile_rows = read_csv('results', 'profile')
        repeat_rows = read_csv('results', 'repeat_sensitivity')
        codes = read_csv('results', 'own_codes')
        wave_codes = read_csv('results', 'context_wave_codes')
        pairwise_rows = read_csv('results', 'own_pairs_with_load')
        pair_n_rows = read_csv('results', 'own_pair_n')
        pearson_source = read_csv('results', 'own_pearson')
        spearman_source = read_csv('results', 'own_spearman')
        coefficients = read_csv('results', 'own_coefficients')
        own_ab_source = read_csv('results', 'own_AB')
        all_metrics = read_csv('results', 'own_all_scenarios')
        sensitivity_rows = read_csv('results', 'own_regression_scenarios')
        endpoint_rows = read_csv('results', 'own_endpoints')
        tests_rows = read_csv('results', 'own_tests')
        influence_a = read_csv('results', 'own_influence_A')
        influence_b = read_csv('results', 'own_influence_B')
        age_common = read_csv('results', 'age_common')
        age_coverage = read_csv('results', 'age_coverage')
        rank_by_age = read_csv('results', 'external_rank_by_age')
        transfer_scenarios = read_csv('results', 'external_rank_scenarios')
        osmi_rank = read_csv('results', 'osmi_rank')
        osmi_matrix = read_csv('results', 'osmi_paired_counts')
        osmi_mapping = read_csv('data', 'osmi_column_mapping')
        own_interviews = read_csv('data', 'own_interviews')
        load_scores = read_csv('data', 'own_load_scores')

    def f(row, key): return float(row[key])
    def i(row, key): return int(float(row[key]))
    def source(name): return next(r for r in sources if r['source'] == name)
    own_source, student_source, osmi_source = source('Own'), source('Student'), source('OSMI')
    assert i(own_source, 'raw') == 40
    assert i(student_source, 'selected') == 843
    assert (i(osmi_source, 'raw'), i(osmi_source, 'selected'), i(osmi_source, 'age_n')) == (1836, 1463, 1461)

    # Model B uses wave-one context coding only. Wave-two context counts are read
    # from reviewed aggregate CSVs, so no wave-two interview identifiers are needed.
    context_by_id = {}
    for row in own_interviews:
        if int(row['wave']) != 1:
            continue
        segment = row['segment_original'].strip()
        if segment == 'Работающие студенты':
            label = 'Учёба и работа'
        elif segment == 'Студентка-активистка':
            label = 'Учёба указана'
        elif segment == 'Сотрудники/ специалисты' or 'сейчас: Предприниматель' in segment:
            label = 'Рабочий контекст'
        else:
            raise ValueError('Unmapped wave-one context category')
        context_by_id[row['id']] = label
    interview_by_id = {r['id']: r for r in own_interviews}
    q = []
    for score in load_scores:
        if score['scope'] != 'current' or int(score['wave']) != 1: continue
        low, high = float(score['low']), float(score['high'])
        if not (0 <= low <= high <= 10): continue
        own = interview_by_id[score['id']]
        q.append({'age': float(own['age_years']),
                  'study': int(context_by_id[own['id']] in ('Учёба указана', 'Учёба и работа')),
                  'low': low, 'high': high,
                  'sleep': None if own['sleep_disruption'] == '' else float(own['sleep_disruption']),
                  'rest': None if own['rest_interrupted'] == '' else float(own['rest_interrupted'])})
    assert len(q) == 12
    ages = np.array([r['age'] for r in q], dtype=float)
    study = np.array([r['study'] for r in q], dtype=float)
    lows = np.array([r['low'] for r in q], dtype=float)
    highs = np.array([r['high'] for r in q], dtype=float)
    scenarios = {'lower': lows, 'mid': (lows + highs) / 2, 'upper': highs}

    def corr_matrix(y, method):
        matrix = np.column_stack([ages, study, y])
        if method == 'pearson': return np.corrcoef(matrix, rowvar=False).tolist()
        return stats.spearmanr(matrix, axis=0).statistic.tolist()
    correlation_scenarios = {s: {m: corr_matrix(y, m) for m in ('pearson', 'spearman')} for s, y in scenarios.items()}
    # Reconcile the midpoint matrix with the archived CSV before publishing.
    labels_check = ['Возраст', 'Учёба', 'Нагрузка']
    for method, source_rows in [('pearson', pearson_source), ('spearman', spearman_source)]:
        for row_index, row in enumerate(source_rows):
            for column_index, label in enumerate(labels_check):
                assert abs(float(row[label]) - correlation_scenarios['mid'][method][row_index][column_index]) < 1e-7
    pairwise_scenarios = {}
    for scenario, y in scenarios.items():
        rows = [{'variable': 'Возраст и нагрузка', 'n': 12, 'rho': float(stats.spearmanr(ages, y).statistic)}]
        for key, label in [('sleep', 'Нарушение сна и нагрузка'), ('rest', 'Прерывание отдыха и нагрузка')]:
            mask = np.array([r[key] is not None for r in q])
            values = np.array([r[key] for r in q if r[key] is not None])
            rows.append({'variable': label, 'n': int(mask.sum()), 'rho': float(stats.spearmanr(values, y[mask]).statistic)})
        if scenario == 'mid':
            for key, source_name in [('age', 'age'), ('sleep', 'sleep'), ('rest', 'rest')]:
                source = next(r for r in pairwise_rows if r['group'] == 'wave1' and r['variable'] == source_name)
                computed = next(r for r in rows if r['variable'].startswith({'age':'Возраст','sleep':'Нарушение','rest':'Прерывание'}[key]))
                assert i(source, 'n') == computed['n']
                assert abs(f(source, 'rho') - computed['rho']) < 1e-7
        pairwise_scenarios[scenario] = rows

    def fit_betas(y):
        xa = np.column_stack([np.ones(12), ages])
        xb = np.column_stack([np.ones(12), ages, study])
        return {'control': [float(np.mean(y))], 'A': np.linalg.lstsq(xa, y, rcond=None)[0].tolist(),
                'B': np.linalg.lstsq(xb, y, rcond=None)[0].tolist()}
    scenario_data = {}
    for scenario in scenarios:
        code = SCENARIOS[scenario]
        y = scenarios[scenario]
        metrics = []
        for model in ('Контроль', 'A', 'B'):
            for sample in ('fit', 'LOO'):
                row = next(r for r in all_metrics if r['model'] == model and r['sample'] == sample and r['scenario'] == code)
                metrics.append({'model': model, 'sample': sample, 'n': i(row, 'n'),
                                'mae': f(row, 'MAE'), 'mse': f(row, 'MSE'), 'r2': f(row, 'R2')})
        scenario_data[scenario] = {'betas': fit_betas(y), 'controlMean': float(np.mean(y)), 'metrics': metrics}

    regression_lines = {'ages': list(range(18, 27))}
    for scenario, y in scenarios.items():
        lines = {}
        for tag, x, groups in [('A', np.column_stack([np.ones(12), ages]), [0]),
                               ('B', np.column_stack([np.ones(12), ages, study]), [0, 1])]:
            beta = np.linalg.lstsq(x, y, rcond=None)[0]
            residual = y - x @ beta
            df = len(y) - x.shape[1]
            sigma2 = float(residual @ residual / df)
            inv = np.linalg.inv(x.T @ x)
            critical = float(stats.t.ppf(.975, df))
            for group in groups:
                fit, lo, hi = [], [], []
                for age in range(18, 27):
                    vector = np.array([1, age] + ([group] if tag == 'B' else []), dtype=float)
                    prediction = float(vector @ beta)
                    se = float(np.sqrt(sigma2 * (vector @ inv @ vector)))
                    fit.append(round(prediction, 4))
                    lo.append(round(prediction - critical * se, 4))
                    hi.append(round(prediction + critical * se, 4))
                lines['A' if tag == 'A' else f'B{group}'] = {'fit': fit, 'lo': lo, 'hi': hi}
        regression_lines[scenario] = lines

    # The midpoint model comparison must match the archived own_AB.csv.
    for row in own_ab_source:
        actual = next(m for m in scenario_data['mid']['metrics'] if m['model'] == row['model'] and m['sample'] == row['sample'])
        assert actual['n'] == i(row, 'n')
        assert abs(actual['mae'] - f(row, 'MAE')) < 1e-6
        assert abs(actual['mse'] - f(row, 'MSE')) < 1e-6
        assert abs(actual['r2'] - f(row, 'R2')) < 1e-6

    sensitivity = []
    for scenario in scenarios:
        code = SCENARIOS[scenario]
        row = next(r for r in sensitivity_rows if r['group'] == 'wave1' and r['scenario'] == code)
        sensitivity.append({'scenario': scenario, 'label': {'lower':'Нижние границы','mid':'Середины диапазонов','upper':'Верхние границы'}[scenario],
                            'n': i(row, 'n'), 'intercept': f(row, 'intercept'), 'slope': f(row, 'slope'),
                            'rho': f(row, 'rho'), 'mae': f(row, 'mae'), 'mse': f(row, 'mse'), 'r2': f(row, 'r2_loo')})
    wave1_scenarios = [r for r in sensitivity_rows if r['group'] == 'wave1']
    scenario_range = {key: [min(f(r, source_key) for r in wave1_scenarios), max(f(r, source_key) for r in wave1_scenarios)]
                      for key, source_key in [('intercept','intercept'),('slope','slope'),('rho','rho'),('mae','mae'),('mse','mse'),('r2loo','r2_loo')]}
    scenario_range['combinations'] = len(wave1_scenarios)
    endpoint_range = {'pearson': [min(f(r, 'r') for r in endpoint_rows), max(f(r, 'r') for r in endpoint_rows)],
                      'spearman': [min(f(r, 'rho') for r in endpoint_rows), max(f(r, 'rho') for r in endpoint_rows)],
                      'combinations': len(endpoint_rows)}

    influence = []
    for model, rows in [('A', influence_a), ('B', influence_b)]:
        influence.append({'model': model, 'n': len(rows), 'maxLeverage': max(f(r, 'leverage') for r in rows),
                          'maxCook': max(f(r, 'Cook') for r in rows),
                          'highLeverage': sum(r['high_h'].lower() == 'true' for r in rows),
                          'highCook': sum(r['high_Cook'].lower() == 'true' for r in rows)})
    tests = [{'model': r['model'], 'koenkerBP': f(r, 'Koenker_BP'), 'bpP': f(r, 'BP_p'),
              'jb': f(r, 'JB'), 'jbP': f(r, 'JB_p')} for r in tests_rows]

    contexts_public = [{'context': r['context'], 'wave1': i(r, 'wave1'), 'wave2': i(r, 'wave2'), 'n': i(r, 'n')} for r in contexts]
    coding_public = [{'field': LABELS[r['field']], 'eligible': i(r, 'eligible'), 'yes': i(r, 'yes'), 'no': i(r, 'no'), 'missing': i(r, 'missing')} for r in codes]
    coding_by_wave = {wave: [{'field': LABELS[r['field']], 'eligible': i(r, 'eligible'), 'yes': i(r, 'yes'), 'no': i(r, 'no'), 'missing': i(r, 'missing')}
                             for r in wave_codes if r['wave'] == wave] for wave in ('1', '2')}
    repeat_aggregate = defaultdict(lambda: {'eligible': 0, 'yes': 0, 'no': 0, 'missing': 0})
    scenario_names = {'Все записи': 'all', 'Без двух записей W1': 'withoutW1', 'Без двух записей W2': 'withoutW2'}
    for row in repeat_rows:
        target = repeat_aggregate[(row['field'], scenario_names[row['scenario']])]
        for key in ('eligible', 'yes', 'no', 'missing'):
            target[key] += i(row, key)
    pair_labels = ['sleep_disruption','concentration_decline','rest_interrupted','stress_or_tension','recovery_practices_used','regular_planned_breaks']
    pair_short = ['Сон','Конц.','Отдых','Стресс','Восст.','Паузы']
    pair_n_map = {r['index']: r for r in pair_n_rows}
    coding_pair_n = {'labels': pair_short,
                     'values': [[i(pair_n_map[row], col) for col in pair_labels] for row in pair_labels]}
    coding_sensitivity = []
    for field in LABELS:
        item = {'field': LABELS[field]}
        for scenario in ('all', 'withoutW1', 'withoutW2'):
            values = repeat_aggregate[(field, scenario)]
            known = values['yes'] + values['no']
            item[scenario] = {'eligible': values['eligible'], 'known': known,
                              'share': known / values['eligible'] if values['eligible'] else None}
        coding_sensitivity.append(item)
    labels = ['Возраст', 'Учёба', 'Нагрузка']
    pair_counts = [[12, 12, 12], [12, 12, 12], [12, 12, 12]]
    profile = {r['stat']: r for r in profile_rows}
    metrics_mid = scenario_data['mid']['metrics']
    models = {r['model']: {'intercept': f(r, 'intercept'), 'age': f(r, 'age'), 'study': f(r, 'study')} for r in coefficients}

    def common(name): return next(r for r in age_common if r['sample'] == name)
    transfer = next(r for r in transfer_scenarios if r['scenario'] == 'mid')
    transfer_slopes = [f(r, 'slope') for r in transfer_scenarios]
    age_coverage_public = [{'age': i(r, 'age'), 'ownN': i(r, 'own_n'), 'studentN': i(r, 'student_n')} for r in age_coverage]
    by_age = [{'age': i(r, 'age'), 'ownN': i(r, 'own_n'), 'predictedLoad': f(r, 'pred_0_10'),
               'studentN': i(r, 'student_n'), 'studentMean': f(r, 'observed_1_5')} for r in rank_by_age]
    osmi_all = next(r for r in osmi_rank if r['year'] == 'all')
    osmi_years = [{'year': i(r, 'year'), 'eligible': i(r, 'eligible'), 'paired': i(r, 'paired'),
                   'excluded': i(r, 'excluded'), 'rho': f(r, 'rho')} for r in osmi_rank if r['year'] != 'all']
    order = ['Never', 'Rarely', 'Sometimes', 'Often']
    matrix_rows = {r['treated / untreated']: r for r in read_csv('results', 'osmi_paired_counts')}
    paired_matrix = [[i(matrix_rows[row], col) for col in order] for row in order]
    osmi_mapping_years = sorted({i(r, 'year') for r in osmi_mapping})
    osmi_mapped_fields = [field for field in ('tech_role', 'age', 'interference_treated', 'interference_untreated')
                          if any(r['field'] == field for r in osmi_mapping)]
    assert osmi_mapping_years == [2017, 2018, 2019, 2020, 2021]
    assert len(osmi_mapped_fields) == 4

    public = {
      'version': '4',
      'own': {
        'n': 40, 'waves': [20, 20], 'loadN': 12,
        'profile': {'n': i(profile['count'], 'own_age'), 'meanAge': f(profile['mean'], 'own_age'),
                    'sdAge': f(profile['std'], 'own_age'), 'medianAge': i(profile['50%'], 'own_age'),
                    'minAge': i(profile['min'], 'own_age'), 'maxAge': i(profile['max'], 'own_age')},
        'models': models,
        'correlation': {'pearson': {'labels': labels, 'values': correlation_scenarios['mid']['pearson'], 'n': pair_counts},
                        'spearman': {'labels': labels, 'values': correlation_scenarios['mid']['spearman'], 'n': pair_counts}},
        'correlationScenarios': correlation_scenarios, 'pairwiseScenarios': pairwise_scenarios,
        'scenarioData': scenario_data, 'regressionLines': regression_lines,
        'metrics': metrics_mid, 'tests': tests, 'influence': influence,
        'sensitivity': sensitivity, 'scenarioRange': scenario_range, 'endpointRange': endpoint_range,
        'codingByWave': coding_by_wave, 'contexts': contexts_public, 'coding': coding_public,
        'codingSensitivity': coding_sensitivity, 'codingPairN': coding_pair_n,
      },
      'external': {
        'student': {'n': i(student_source, 'selected'), 'commonAgeN': i(common('Student, общие возрасты'), 'n'),
                    'ownCommonAgeN': i(common('Own, середины'), 'n'), 'ages': [18,19,20,21],
                    'rho': f(transfer, 'rho_external'), 'tau': f(transfer, 'tau_b'),
                    'studentAgeRho': f(common('Student, общие возрасты'), 'rho'), 'ageCoverage': age_coverage_public, 'byAge': by_age,
                    'ownRhoByScenario': {'lower': f(common('Own, нижние границы'), 'rho'),
                                         'mid': f(common('Own, середины'), 'rho'),
                                         'upper': f(common('Own, верхние границы'), 'rho')},
                    'externalSlopeRange': [min(transfer_slopes), max(transfer_slopes)]},
        'osmi': {'raw': i(osmi_source, 'raw'), 'selected': i(osmi_source, 'selected'), 'ageN': i(osmi_source, 'age_n'),
                 'paired': i(osmi_all, 'paired'), 'years': [2017,2018,2019,2020,2021],
                 'rho': f(osmi_all, 'rho'), 'mappingYears': osmi_mapping_years, 'mappedFields': osmi_mapped_fields,
                 'pairedMatrix': paired_matrix, 'rankByYear': osmi_years}
      },
      'caveats': ['40 — число записей интервью, не число уникальных участников.',
                  'Числовая регрессионная выборка содержит 12 записей первой волны.',
                  'Модель A: возраст; модель B: возраст и индикатор учёбы.',
                  'Student и OSMI — внешние источники; их шкалы не объединяются с собственной шкалой 0–10.',
                  'Парные ответы OSMI не являются экспериментальной оценкой эффективности лечения.']
    }
    args.output.write_text('/* Generated from Overload Research v4. Do not edit by hand. */\nwindow.OVERLOAD_V4 = ' +
                           json.dumps(public, ensure_ascii=False, separators=(',', ':')) + ';\n', encoding='utf-8')
    print(f'Wrote aggregate-only data: {args.output}')


if __name__ == '__main__':
    main()
