/* The content of the site: edit here to change news, papers, teaching, talks, poems and the lists on the About page.
   An entry with "draft": true is not shown on the pages, but anyone can still read it in this file.
   "cv": the name of the CV file (for example "cv.pdf"); while it is empty the links to the CV stay hidden. */
window.SITE = {
  "person": {
    "name": "Federico Perlino",
    "aliases": [
      "Federico L. Perlino",
      "Federico Perlino",
      "F. L. Perlino",
      "F. Perlino"
    ],
    "email": "federico.perlino@warwick.ac.uk",
    "cv": ""
  },
  "news": [
    {
      "date": "2026-12",
      "text": "I presented our paper <a href=\"research.html#deep-gp-dag\">Deep Gaussian Processes on Directed Acyclic Graphs</a> at <em>NeurIPS 2026</em> in Sydney!"
    },
    {
      "date": "2026-09",
      "text": "I am delighted I’ve been invited to give a talk at the retreat of the ERC project <a href=\"https://cordis.europa.eu/project/id/101043321\">EXPOMET</a>, talking about machine learning frameworks for partially observed data in mass spectrometry."
    },
    {
      "date": "2026-06",
      "text": "Happy to share that my MSc thesis received the prize for the best MSc thesis in methodological statistics from the Italian Statistical Society."
    },
    {
      "date": "2026-03",
      "text": "I won first prize in the Statistics Tutorial Leader Teaching Award at the University of Warwick, for my Term 1 teaching in Monte Carlo Methods."
    }
  ],
  "publicationGroups": [
    {
      "id": "phd",
      "title": "PhD research",
      "lead": true
    },
    {
      "id": "methods",
      "title": "Methods for real‑world problems"
    },
    {
      "id": "collab",
      "title": "Collaborative research",
      "fields": [
        "Cancer epidemiology",
        "Behavioural science"
      ]
    }
  ],
  "publications": [
    {
      "id": "deep-gp-dag",
      "group": "phd",
      "title": "Deep Gaussian Processes on Directed Acyclic Graphs",
      "authors": [
        "Federico L. Perlino",
        "Oliver Hamelijnck",
        "Adam M. Johansen",
        "Theodoros Damoulas"
      ],
      "year": 2026,
      "type": "conference",
      "venue": "Advances in Neural Information Processing Systems (NeurIPS 2026)",
      "arxiv": "2607.09645",
      "links": {
        "arxiv": "https://arxiv.org/abs/2607.09645",
        "pdf": "https://arxiv.org/pdf/2607.09645",
        "code": "https://github.com/federicoperlino/dagdgp"
      }
    },
    {
      "id": "interim-event-counts",
      "group": "methods",
      "title": "Quantifying Uncertainty in Future Event Counts at Interim Analyses of Time-to-Event Trials, with an Application to Pediatric Oncology",
      "authors": [
        "Edoardo Ratti",
        "Federico L. Perlino",
        "Stefania Galimberti",
        "Maria G. Valsecchi"
      ],
      "year": 2026,
      "type": "preprint",
      "venue": "arXiv preprint 2601.04192",
      "arxiv": "2601.04192",
      "links": {
        "arxiv": "https://arxiv.org/abs/2601.04192",
        "pdf": "https://arxiv.org/pdf/2601.04192"
      }
    },
    {
      "id": "bayes-lods",
      "group": "methods",
      "title": "A Bayesian Parametric and Nonparametric Approach for the Imputation of Multivariate Left-Censored Data Due to Limit of Detection",
      "authors": [
        "Federico L. Perlino",
        "Bernardo Nipoti",
        "Paige L. Williams",
        "Andrea Bellavia"
      ],
      "year": 2025,
      "type": "journal",
      "venue": "Statistics in Medicine, 44(28–30), e70326",
      "doi": "10.1002/sim.70326",
      "links": {
        "paper": "https://doi.org/10.1002/sim.70326",
        "code": "https://github.com/federicoperlino/BayesLODs"
      },
      "bibtex": "@article{perlino2025bayesian,\n  title   = {A Bayesian Parametric and Nonparametric Approach for the Imputation of Multivariate Left-Censored Data Due to Limit of Detection},\n  author  = {Perlino, Federico L. and Nipoti, Bernardo and Williams, Paige L. and Bellavia, Andrea},\n  journal = {Statistics in Medicine},\n  volume  = {44},\n  number  = {28-30},\n  pages   = {e70326},\n  year    = {2025},\n  doi     = {10.1002/sim.70326}\n}"
    },
    {
      "id": "covid-behaviour",
      "group": "collab",
      "field": "Behavioural science",
      "title": "Behavioral Changes After the COVID-19 Lockdown in Italy",
      "authors": [
        "Veronica Cucchiarini",
        "Laura Caravona",
        "Laura Macchi",
        "Federico L. Perlino",
        "Riccardo Viale"
      ],
      "year": 2021,
      "type": "journal",
      "venue": "Frontiers in Psychology, 12, 617315",
      "doi": "10.3389/fpsyg.2021.617315",
      "links": {
        "paper": "https://doi.org/10.3389/fpsyg.2021.617315",
        "pdf": "https://www.frontiersin.org/journals/psychology/articles/10.3389/fpsyg.2021.617315/pdf"
      }
    },
    {
      "id": "mondo-digitale",
      "group": "collab",
      "field": "Behavioural science",
      "title": "Il mondo digitale",
      "title_en": "The digital world",
      "lang": "it",
      "authors": [
        "Marco Fasoli",
        "Federico L. Perlino"
      ],
      "year": 2021,
      "type": "chapter",
      "venue": "Chapter XVIII in R. Viale and L. Macchi (eds), Analisi comportamentale delle politiche pubbliche. Nudge e interventi basati sulle scienze cognitive, il Mulino",
      "book": {
        "title": "Analisi comportamentale delle politiche pubbliche. Nudge e interventi basati sulle scienze cognitive",
        "editors": "Viale, Riccardo and Macchi, Laura",
        "publisher": "il Mulino",
        "chapter": "XVIII",
        "isbn": "9788815290137"
      },
      "links": {
        "book": "https://www.mulino.it/isbn/9788815290137"
      }
    },
    {
      "id": "nudge-ambiente",
      "group": "collab",
      "field": "Behavioural science",
      "title": "Nudge efficaci a favore dell’ambiente",
      "title_en": "Effective nudges for the environment",
      "lang": "it",
      "authors": [
        "Estefanya Vazquez-Casaubon",
        "Aysegul Kanay",
        "Denis Hilton"
      ],
      "translator": "Federico L. Perlino",
      "bibtex": "@incollection{vazquezcasaubon2021nudge,\n  title      = {Nudge efficaci a favore dell'ambiente},\n  author     = {Vazquez-Casaubon, Estefanya and\n                   Kanay, Aysegul and\n                   Hilton, Denis},\n  translator = {Perlino, Federico L.},\n  year       = {2021},\n  booktitle  = {Analisi comportamentale delle politiche pubbliche. Nudge e interventi basati sulle scienze cognitive},\n  editor     = {Viale, Riccardo and Macchi, Laura},\n  publisher  = {il Mulino},\n  chapter    = {VII},\n  language   = {italian}\n}",
      "year": 2021,
      "type": "translation",
      "venue": "Chapter VII in R. Viale and L. Macchi (eds), Analisi comportamentale delle politiche pubbliche. Nudge e interventi basati sulle scienze cognitive, il Mulino",
      "links": {
        "book": "https://www.mulino.it/isbn/9788815290137"
      }
    },
    {
      "id": "ages-ordet",
      "group": "collab",
      "field": "Cancer epidemiology",
      "title": "Advanced Glycation End Products and Breast Cancer Risk in a Sample of the ORDET Cohort",
      "authors": [
        "Claudia Agnoli",
        "Federico Perlino",
        "Giulia Guerra",
        "Martina Quartiroli",
        "Claudia Vener",
        "Pierluigi Mauri",
        "Antonella de Palma",
        "Elisabetta Venturelli",
        "Sabina Sieri"
      ],
      "year": 2025,
      "type": "journal",
      "venue": "The International Journal of Biological Markers, 40, 75–79",
      "doi": "10.1177/03936155241309927",
      "links": {
        "paper": "https://doi.org/10.1177/03936155241309927"
      }
    }
  ],
  "teaching": [
    {
      "course": "Computer Programming",
      "role": "Graduate Teaching Assistant",
      "place": "London School of Economics",
      "years": "2026"
    },
    {
      "course": "Monte Carlo Methods",
      "role": "Graduate Teaching Assistant",
      "place": "University of Warwick",
      "years": "2025–2026"
    },
    {
      "course": "Machine Learning Frameworks",
      "role": "Graduate Teaching Assistant",
      "place": "University of Warwick",
      "years": "2025–2026"
    },
    {
      "course": "Advanced Time Series Analysis",
      "role": "Teaching Associate",
      "place": "University of Milano-Bicocca",
      "years": "2022–2023",
      "note": "Individual tutoring for MSc Data Science students."
    },
    {
      "course": "Probability Theory",
      "role": "Teaching Associate",
      "place": "University of Milano-Bicocca",
      "years": "2022–2023",
      "note": "Individual tutoring for BSc Statistics students."
    },
    {
      "course": "Philosophy and Methodology of Science",
      "role": "Teaching Associate",
      "place": "University of Milano-Bicocca",
      "years": "2020–2023",
      "note": "Undergraduate teaching over three academic years, on Bayesian reasoning, causal explanation and theories of rationality."
    }
  ],
  "talks": [
    {
      "title": "ISCB–GMDS Conference",
      "kind": "invited",
      "with": "Edoardo Ratti",
      "place": "Freiburg",
      "date": "2026-09-27",
      "when": "2026",
      "links": {
        "event": "https://iscbgmds2026.info"
      }
    },
    {
      "title": "Bayesian Young Statisticians Meeting",
      "kind": "poster",
      "place": "Ca’ Foscari University of Venice",
      "date": "2024-06-29",
      "when": "2024",
      "links": {
        "event": "https://events.stat.uconn.edu/BAYSM2024/"
      }
    },
    {
      "title": "ISBA World Meeting",
      "kind": "attended",
      "place": "Ca’ Foscari University of Venice",
      "date": "2024-07-01",
      "when": "2024",
      "links": {
        "event": "https://www.unive.it/isba2024"
      }
    },
    {
      "title": "NeurIPS 2026",
      "kind": "poster",
      "place": "Sydney",
      "date": "2026-12-06",
      "when": "2026"
    },
    {
      "title": "Gaussian Process Summer School",
      "kind": "attended",
      "place": "University of Manchester",
      "date": "2026-09-14",
      "when": "2026",
      "links": {
        "event": "https://gpss.cc"
      }
    },
    {
      "title": "EXPOMET Retreat",
      "kind": "invited",
      "place": "University of Vienna",
      "date": "2026-09",
      "when": "2026"
    },
    {
      "title": "OCEAN Workshop",
      "kind": "talk",
      "place": "Durham University",
      "date": "2026-09",
      "when": "2026",
      "links": {
        "event": "https://www.maths.dur.ac.uk/stats/ocean26/"
      }
    },
    {
      "title": "Warwick Statistics Conference",
      "kind": "contributed",
      "place": "University of Warwick",
      "date": "2026-04-22",
      "when": "2026",
      "links": {
        "event": "https://warwick.ac.uk/fac/sci/statistics/news/deptconf/programme2026/"
      }
    },
    {
      "title": "Interdisciplinary AI Symposium",
      "kind": "organiser",
      "place": "University of Warwick",
      "date": "2025-06-23",
      "when": "2025",
      "links": {
        "event": "https://warwick.ac.uk/research/spotlights/society-culture/news-events/aisymposium/"
      }
    },
    {
      "title": "BioEpiEdu Summer School",
      "kind": "organiser",
      "place": "Treviso",
      "date": "2025-06-02",
      "when": "2025",
      "links": {
        "event": "https://bioepiedu.org"
      }
    },
    {
      "title": "BioEpiEdu Summer School",
      "kind": "organiser",
      "place": "Treviso",
      "date": "2023-06-04",
      "when": "2023",
      "links": {
        "event": "https://bioepiedu.org"
      }
    },
    {
      "title": "Winter School in Causal Inference",
      "kind": "attended",
      "place": "University of Milano-Bicocca",
      "date": "2021-12-14",
      "when": "2021"
    },
    {
      "title": "Masterclass in Risk Literacy and Medical Decision Making",
      "kind": "attended",
      "place": "Collegio Carlo Alberto, Turin",
      "date": "2018-12",
      "when": "2018"
    },
    {
      "title": "GESIS Summer School in Methodologies of Social Science",
      "kind": "attended",
      "place": "Cologne",
      "date": "2019-08",
      "when": "2019"
    },
    {
      "title": "Young Researchers’ Meeting",
      "kind": "talk",
      "place": "University of Warwick",
      "date": "2026-03-12",
      "when": "2026"
    },
    {
      "title": "Istituto Nazionale dei Tumori",
      "kind": "talk",
      "place": "Milan",
      "date": "2024-10-08",
      "when": "2024"
    }
  ],
  "writing": [
    {
      "id": "eta-laica",
      "title": "L’età laica",
      "kind": "poem",
      "lang": "it",
      "text": "Quel lamento\nio sento\ntalvolta\ne si perde nella via\nlogorata\nche fra quantità e relazioni\nIo vivo, forse fuori da me\neppure, estremamente mio\nsi tace in un altro silenzio\n\noggi,\nd’altri simboli ragiono"
    },
    {
      "id": "riscatto-abbandono",
      "title": "Ri(s)catto; Abbandono",
      "kind": "poem",
      "lang": "it",
      "text": "Supino, ho perle dinnanzi\nSul fianco il tuo dono,\nCorone, di spine...\nChe sia come il fuoco in gelid’acqua\nVedi,\naltro non fui che di te\nLa pavida emanazione...\nSpasmi recalcitravo\nAlla dissimulazione\n\nMa sai,\nDi lontane esperienze è un\nDocile e opaco frammento\nUn lume fugace\ninterrotto dal vento\nUna lince contrita\nal contempo silente\n\nForse forte sarò,\nSe mai più\n“Proiettare!”:\nCome diopside la\nstella infranta,\nper le ombre mie\nNel tuo ar-dire riposte,\nForse sì\nSono ormai\nGrande abbastanza."
    },
    {
      "id": "tesi",
      "title": "Inganno",
      "kind": "poem",
      "lang": "it",
      "text": "Tesi, e con mano tremante\nRosseggiano i passi\nDel tuo pensare\nE se nel cielo pone dimora\nLà, solo, sta il suo sapore\nViva bellezza dall’astuto fascino\nIncanta le strade con folti eloqui\nSuonan distese le sue audaci parole\nAbbagliano i volti di chi sta ad aspettare\nMa ormeggiando all’ombra dei ricordi\nScorgi nel cielo quell’odore di terra\nE quel profumo che svela l’inganno\nAh, quel profumo...\nÈ lo stesso che ti traeva in inganno"
    },
    {
      "id": "reboante",
      "title": "Reboante",
      "kind": "poem",
      "lang": "it",
      "text": "Un suono riecheggia\nE riverbera\nIncessantemente tuo\nNel soffio fragoroso del vento\nEd è come la quiete\nTempesta silente\nChe all’apparir si nasconde\nMa si dà, alla mente"
    },
    {
      "id": "sul-calar-della-sera",
      "title": "Sul calar della sera",
      "kind": "poem",
      "lang": "it",
      "text": "Sul calar della sera\nPiù scuri si fanno i pensieri\nCome il vermiglio color del cielo\nChe s’approssima all’imbrunire\nUn uomo in silenzio sedeva sul fiume\nPiangente guardava quell’acqua...\nLe lacrime delle sue voluttà\nVersate sul letto celeste\nErano ormai\nPer sempre\nPerdute\nQuel flusso costante diviene\nNon attende il destino d’un uomo\nNon si cura del suo dolore\nEppure, lì, s’alza un sospiro\nE si sente qualcosa che muore"
    },
    {
      "id": "luna",
      "title": "Luna.",
      "kind": "poem",
      "lang": "it",
      "text": "Cammino\nper sentieri già noti\nnaufrago di fioca speranza\nrinchiusa nel lume dei giorni;\ne mirando lo sguardo al disiato orizzonte\ndomando\ncome fanciullo che al gioco è iniziato\nse è giusto quel che ci accade\ne che fare della dolce etade\nch’ a obliar, diniego si crede?"
    },
    {
      "id": "anassimandro",
      "title": "Anassimandro",
      "subtitle": "Messa in poesia",
      "note": "<p>The poem puts into verse the only fragment of Anaximander that has come down to us, preserved by Simplicius in his commentary on Aristotle’s <i>Physics</i> (DK 12 B1).</p><blockquote>And into that from which things take their rise they pass away once more, as is ordained; for they make reparation and satisfaction to one another for their injustice according to the appointed time.</blockquote><p class=\"leaf-source\">Translated by John Burnet, <i>Early Greek Philosophy</i>, 1908.</p>",
      "kind": "poem",
      "lang": "it",
      "text": "Opposti tra loro in conflitto\ndistanti nei natural fatti\nentrambi destinati\na necessaria distruzione\ngià ché l’ordine del tempo\nne determina la fine\nespiando l’ingiustizia della disgiunzione\ndalla matrice, unica e originaria\ncui dovranno tornare\ncome pena si deve patire."
    },
    {
      "id": "esperimenti-ermetici-1",
      "title": "Esperimenti ermetici 1 · Dissidio",
      "kind": "poem",
      "lang": "it",
      "text": "Tripudio di suoni,\nviolenza d’immagini\nraccapriccio del mondo\ncommedia del sentimento...\nsguardo affamato, pensiero del nulla:\nodo\nle voci silenti d\nei gelidi moti,\ndelle stasi roventi."
    },
    {
      "id": "esperimenti-ermetici-2",
      "title": "Esperimenti ermetici 2 · Dissidio",
      "kind": "poem",
      "lang": "it",
      "text": "Tripudio di suoni,\nasprezza d’imago\nrebiglio del mondo\ncantica del sentimento...\nstralucenti, bramos’occhi\ndel cogitar delubro:\ne s’odon\nle voci silenti,\ndei gelidi moti\ndelle stasi roventi."
    }
  ],
  "education": [
    {
      "when": "2024–present",
      "what": "PhD in Statistics, University of Warwick",
      "note": "Supervised by Adam M. Johansen and Theodoros Damoulas."
    },
    {
      "when": "2024",
      "what": "MSc in Statistics and Economics, University of Milano-Bicocca",
      "note": "Statistics and Data Science track · 120 ECTS · 110/110 cum laude*"
    },
    {
      "when": "2023",
      "what": "Postgraduate Diploma in Biostatistics, University of Padua",
      "note": "60 ECTS · Passed with Excellent mention."
    },
    {
      "when": "2020",
      "what": "BSc in Sociology, University of Milano-Bicocca",
      "note": "180 ECTS · 110/110 cum laude*"
    }
  ],
  "experience": [
    {
      "when": "2024–present",
      "what": "Doctoral Researcher, University of Warwick",
      "note": "Probabilistic deep learning."
    },
    {
      "when": "2024",
      "what": "Research Scientist, Istituto Nazionale dei Tumori, Milan",
      "note": "Machine learning frameworks for high-dimensional omics data."
    },
    {
      "when": "2023–2024",
      "what": "Visiting Research Scientist, Harvard University",
      "note": "Bayesian modelling of partially observed mass spectrometry data."
    },
    {
      "when": "2019–2023",
      "what": "Statistical Consultant, SIGMA Smart Learning",
      "note": "Study design and data analysis for organisational development."
    },
    {
      "when": "2019–2021",
      "what": "Research Assistant, Behavioral Insights Bicocca",
      "note": "Methodologies for behavioural research."
    }
  ],
  "awards": [
    {
      "when": "2026",
      "what": "Oliviero Lessi Prize",
      "note": "Best MSc Thesis in Methodological Statistics (Italy)."
    },
    {
      "when": "2026",
      "what": "1st Prize, Statistics Tutorial Leader Teaching Award, University of Warwick",
      "note": "Awarded for Term 1 teaching in Monte Carlo Methods."
    },
    {
      "when": "2023",
      "what": "Best Thesis Prize, University of Padua",
      "note": "Bayesian modelling of maternal complications during childbirth."
    },
    {
      "when": "2020",
      "what": "Academic Merit Award, University of Milano-Bicocca",
      "note": "Award given to students with outstanding performance in coursework and dissertation."
    }
  ],
  "service": [
    {
      "when": "2026",
      "what": "Program Committee member, AI for Good track, IJCAI-ECAI 2026",
      "note": "International Joint Conference on Artificial Intelligence. Certificate of Appreciation."
    },
    {
      "when": "2025–2026",
      "what": "PhD Representative, Departmental IT Committee",
      "note": "Department of Statistics, University of Warwick."
    }
  ]
};
