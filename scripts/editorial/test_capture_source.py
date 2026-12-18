import unittest
from capture_source import apply

ROWS = {'42': {'texto': 'Art. 42. Novo.', 'texto_sha256': 'b' * 64}}
OLD = {'capturado_em': '2026-12-18T13:00:21+00:00', 'fonte_url': 'u', 'norma': 'l9099', 'numero': '42',
       'texto': 'Art. 42.', 'texto_sha256': 'a' * 64, 'pagina_sha256': 'c' * 64}
WHEN = '2027-02-01T10:00:00+00:00'

class CaptureProvenance(unittest.TestCase):
    def test_intermediary_capture_is_marked_and_direct_is_not(self):
        self.assertEqual(apply([], ROWS, 'l9099', ['42'], 'd' * 64, WHEN, 'intermediario')[0]['proveniencia'], 'intermediario')
        self.assertNotIn('proveniencia', apply([], ROWS, 'l9099', ['42'], 'd' * 64, WHEN)[0])

    def test_direct_capture_replaces_intermediary_and_records_the_switch_with_date(self):
        out = apply([{**OLD, 'proveniencia': 'intermediario'}], ROWS, 'l9099', ['42'], 'd' * 64, WHEN, replace=True)
        self.assertEqual(len(out), 1)
        self.assertNotIn('proveniencia', out[0])
        self.assertEqual(out[0]['proveniencia_historico'], [{'em': WHEN, 'de': 'intermediario', 'para': 'direta',
            'captura_anterior': OLD['capturado_em'], 'texto_sha256_anterior': 'a' * 64, 'pagina_sha256_anterior': 'c' * 64}])

    def test_refuses_to_overwrite_without_the_flag_or_a_direct_capture(self):
        marked = {**OLD, 'proveniencia': 'intermediario'}
        with self.assertRaises(SystemExit): apply([marked], ROWS, 'l9099', ['42'], 'd' * 64, WHEN)
        with self.assertRaises(SystemExit): apply([OLD], ROWS, 'l9099', ['42'], 'd' * 64, WHEN, replace=True)
        with self.assertRaises(SystemExit): apply([marked], ROWS, 'l9099', ['42'], 'd' * 64, WHEN, 'intermediario', True)

if __name__ == '__main__':
    unittest.main()
