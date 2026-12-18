import unittest
from parse import parse_html

class ParserTests(unittest.TestCase):
    def test_keeps_devices_notes_and_excludes_headings(self):
        rows = parse_html('<p>Art. 300. A tutela será concedida.</p><p>§ 1º Caução. (Redação dada pela Lei X)</p><p>CAPÍTULO II</p><p>Brasília, data.</p>', 'cpc')
        self.assertEqual(rows[0]['dispositivos'], ['§ 1º Caução. (Redação dada pela Lei X)'])
        self.assertNotIn('Brasília', rows[0]['texto'])

    def test_excludes_superseded_text(self):
        rows = parse_html('<p><strike>Art. 1º Antiga.</strike></p><p>Art. 1º Atual.</p><p><span style="text-decoration:line-through">§ 1º Antigo.</span></p>', 'cc')
        self.assertEqual(rows[0]['texto'], 'Art. 1º Atual.')

    def test_distinct_adct_numbering(self):
        rows = parse_html('<p>Art. 1º Principal.</p><p><a name="adct"></a>ADCT</p><p>Art. 1º Transitório.</p>', 'cf')
        self.assertEqual([r['secao'] for r in rows], ['principal', 'adct'])

    def test_skips_clt_enacting_articles(self):
        rows = parse_html('<p>Art. 1º Aprova.</p><p>CONSOLIDAÇÃO DAS LEIS DO TRABALHO</p><p>Art. 1º Esta Consolidação.</p>', 'clt')
        self.assertEqual(rows[0]['caput'], 'Art. 1º Esta Consolidação.')

    def test_suffix_and_thousand_separator(self):
        rows = parse_html('<p>Art. 1.072. Revogam-se:</p><p>Art. 206-A. Prescrição.</p>', 'cpc')
        self.assertEqual([r['numero'] for r in rows], ['1072', '206-A'])

    def test_official_double_punctuation(self):
        rows = parse_html('<p>CONSOLIDAÇÃO DAS LEIS DO TRABALHO</p><p>Art. . 154 - Norma.</p>', 'clt')
        self.assertEqual(rows[0]['numero'], '154')

    def test_no_suffix_from_first_word(self):
        rows = parse_html('<p>Art. 58 - As regras.</p><p>Art. 58-A. Regime parcial.</p>', 'cc')
        self.assertEqual([r['numero'] for r in rows], ['58', '58-A'])

    def test_juizados_keeps_paragraphs_and_inclusion_note(self):
        rows = parse_html('<p>Art. 12-A. Na contagem, computar-se-ão somente os dias úteis. (Incluído pela Lei nº 13.728, de 2018)</p><p>Art. 42. O recurso será interposto no prazo de dez dias.</p><p>§ 1º O preparo será feito nas quarenta e oito horas seguintes à interposição.</p><p>§ 2º Resposta em dez dias.</p><p>Art. 43. Efeito devolutivo.</p>', 'l9099')
        self.assertEqual([r['numero'] for r in rows], ['12-A', '42', '43'])
        self.assertIn('Incluído pela Lei nº 13.728', rows[0]['texto'])
        self.assertEqual(len(rows[1]['dispositivos']), 2)
        self.assertTrue(rows[1]['fonte_url'].startswith('https://www.planalto.gov.br/ccivil_03/leis/l9099.htm'))

    def test_duplicate_fails_closed(self):
        with self.assertRaises(ValueError):
            parse_html('<p>Art. 1º A.</p><p>Art. 1º B.</p>', 'cpc')

if __name__ == '__main__':
    unittest.main()
