"""Pure tests. No recording, speech model, FFmpeg or network required."""
import json
import tempfile
from pathlib import Path
from unittest import TestCase, main
import captions as c


class Captions(TestCase):
    def test_language_and_timing(self):
        words = [(200, 1100, 'Blauer'), (1350, 1540, 'Punkt.'), (1570, 2060, 'Prüfen')]
        vtt,n = c.make_draft(words,'de',2200)
        self.assertEqual(n,2)
        self.assertTrue(vtt.startswith('WEBVTT\n\nNOTE Entwurf.'))
        self.assertIn('00:00:00.200 --> 00:00:01.540\nBlauer Punkt.',vtt)
        self.assertEqual(c.stamp(1800000),'00:30:00.000')

    def test_escape(self):
        vtt,n=c.make_draft([(100,500,'&<b>-->')],'en',1500)
        self.assertIn('&amp;&lt;b&gt;--&gt;',vtt)
        self.assertNotIn('<b>',vtt)

    def test_bad_duration_and_overlap(self):
        for seq,t in [([],1500),([(9,5,'B')],12),([(0,201,'B')],200),
                      ([(0,7,'B'),(6,10,'C')],100),([(0,7,'B')],1800001)]:
            with self.assertRaises(c.DraftError):
                c.make_draft(seq,'de',t)

    def test_words_preserved_when_review_limit_exceeded(self):
        seq=[(i*1000,i*1000+100,str(i)+'.') for i in range(180)]
        text,count=c.make_draft(seq,'de',180000)
        self.assertEqual(count,80)
        words=' '.join(block.split('\n')[1] for block in text.strip().split('\n\n')[2:])
        self.assertEqual(words,' '.join(w[2] for w in seq))
        with self.assertRaises(c.DraftError):
            c.make_draft([(i*4000,i*4000+100,'B') for i in range(90)],'de',360000)

    def test_model_output(self):
        x={'result':[{'word':'prüfen','start':0.18,'end':1.35}]}
        self.assertEqual(c.words_from_result(json.dumps(x)),[(180,1350,'prüfen')])
        for x in [{'text':'No timing'},{'result':[{'start':-1,'end':2,'word':'Z'}]},
                  {'result':[{'start':0,'end':2,'word':'A\x00B'}]}]:
            with self.assertRaises(c.DraftError):
                c.words_from_result(json.dumps(x))

    def test_never_overwrite(self):
        with tempfile.TemporaryDirectory() as d:
            path=Path(d)/'draft.vtt'
            c.save_new(path,'original')
            with self.assertRaises(FileExistsError):
                c.save_new(path,'overwritten')
            self.assertEqual('original',path.read_text())
            with self.assertRaises(c.DraftError):
                c.save_new(Path(d)/'source.mp4','bad')

    def test_no_playlist_or_url_inputs(self):
        for source in ('https://example.org/recording.wav','test.m3u8'):
            with self.assertRaises(c.DraftError):
                c.decode(Path(source),Path('.'))


if __name__=='__main__':
    main()
