---
title: "ScienceBeam Parser: new models, and a choice of how to run them"
date: 2026-12-09T15:31:00Z
summary: "What has changed in ScienceBeam Parser?"
image: "./hero.png"
imageAlt: "The ScienceBeam wordmark, with the word Parser beneath it"
authors:
  - name: Daniel Ecer
  - name: Luca Foppiano
    guest: true
    affiliation: ScienciaLAB
---

*ScienceBeam Parser turns research PDFs into structured, machine-readable XML. We have retrained the models it uses, focusing on improving support for articles published in multiple languages, and made its operation a choice for whoever deploys it. This post is the technical detail behind [Reintroducing ScienceBeam](/blog/sciencebeam-reintroduced/).*

## What is ScienceBeam Parser?

ScienceBeam Parser converts research PDFs into JATS (Journal Article Tag Suite), the XML format publishers and archives use to represent an article's structure. While a PDF focuses on presentation for humans, JATS provides a precise machine-readable representation of the article: its title and authors, its sections, its figures and tables, its reference list. The challenge is getting from one to the other, which ScienceBeam Parser solves.

It is a Python implementation that follows [Grobid](https://github.com/grobidOrg/grobid)'s approach, the widely used open-source tool for extracting structured data from scholarly documents, and is compatible with Grobid's model formats. It reproduces most of Grobid's model architecture and follows a similar annotation strategy for the training data it was built from.

The statistical models we train are in a format Grobid can read. On top of that, ScienceBeam Parser provides separate deep-learning models, trained with our own trainer, that take a different approach from Grobid's. Today, those are not compatible, and we are working on moving more of that upstream. Both sets are on Hugging Face at [elifepathways/sciencebeam-sequence-models](https://huggingface.co/elifepathways/sciencebeam-sequence-models).

ScienceBeam Parser is MIT-licensed and developed in the open at [github.com/eLifePathways/sciencebeam-parser](https://github.com/eLifePathways/sciencebeam-parser).

## A cascade of models

ScienceBeam Parser runs a sequence of small models, each handling one part of the problem and passing its result to the next. One divides the page into regions: the front matter, the body, the reference list. Another reads the front matter for the article's title, authors, affiliations and abstract. The reference list is first cut into individual references, and each one is then segmented into parts such as the title and the authors.

<figure>

![The parser's four stages. Page division decides which part of the page is front matter, body or reference list. It feeds the front matter model, which reads the title, authors and abstract, and separately the reference list model, which splits the list into individual references and passes each one to the reference parsing model.](./parser-stages.png)

<figcaption>Figure 1. The parser reads a PDF in stages. Each stage only sees what the stage before it passed on. The recommended profile retrains all four.</figcaption>
</figure>

Each model focuses on a small problem and can be retrained or replaced on its own. Each stage can be run by a different kind of model altogether: a statistical model, a neural network, or a large language model.

Retraining the page division changes what the front matter and reference models see. Their scores can move even when those models are the same.

## Where the data comes from

Those models learn from examples, documents containing the expected "structure": where someone marked which words are the title, which are an author, etc. Producing those by hand is time-consuming.

Instead, we generate them from existing data, the published JATS XML. For each document, we find where the values from its XML appear in the PDF's text, and label those words. Different models use different parts of the XML.

The matching is approximate, and the data it produces is not clean: a value can be matched to the wrong place on the page, or a region can take in text that does not belong to it. We review samples and count how much of the labelling can be traced back to the article's XML.

We build our training dataset starting from Grobid's training corpus. We add two corpora published under a permissive licence (Creative Commons, such as CC-BY, CC0): ORE (Open Research Europe) and SciELO Preprints (Scientific Electronic Library Online).

The evaluation dataset comprises six corpora: [PKP Manuscripts](https://pkp.sfu.ca/2016/04/18/the-xml-markup-evaluation-corpus/) (Public Knowledge Project), SciELO Brazil, SciELO Mexico, SciELO Preprints, ORE, and bioRxiv. We ensure no overlap between the two datasets to avoid data contamination.

We published the datasets with documents under permissive licences on [Hugging Face](https://huggingface.co/elifepathways). We describe them in depth in [our post on those datasets](/blog/sciencebeam-datasets/).

## How we measure

We score our evaluation using the F-score (or F1) between zero and one. An F1 score is high only when the parser finds most of what the document declares (Recall), and most of what it returns is correct (Precision). A value (e.g. title) counts as found when it is at least eighty per cent similar (normalised Levenshtein similarity) to the published one, not identical, so spacing and punctuation do not count against it.

We computed the evaluation from the corpora described above, comprising 280 documents. Those documents are almost entirely in English, Portuguese and Spanish.

We established our baseline using ScienceBeam Parser with the Grobid CRF (Conditional Random Field) models from version 0.9.1 (released in August 2026). The baseline scores are within 0.02 compared with Grobid 0.9.1.

## Titles and abstracts in more than one language

About a third of these documents have titles in more than one language. This challenge has gained attention with recent efforts towards extracting text from documents in languages other than English.

For example, [a document from SciELO Preprints](https://doi.org/10.1590/scielopreprints.746) whose title appears in three languages came back as a single title:

> COVID-19 e a Odontologia na prática atual COVID-19 and Dentistry in current practice COVID-19 y Odontología en la práctica actual

The parser now splits a title like that into one per language. Splitting alone takes titles from 0.74 to 0.82. The retrained page division takes them to 0.85, and the retrained front matter model to 0.89.

<figure>

![Titles found correctly under four configurations of the same parser, each adding one change to the one before it. The previous models, with titles left as the front matter model labelled them, reach 0.74. Turning the title splitting rule on reaches 0.82, adding the retrained page division 0.85, and adding the retrained front matter model 0.89.](./titles-by-configuration.png)

<figcaption>Figure 2. Evaluation scores for the title. 1.00 is a perfect score.</figcaption>
</figure>

Abstracts had the same problem. An article published in two languages carries two abstracts, and the parser kept the first and discarded the rest. With one setting, it now returns every abstract it finds and says which language each is in.

<figure>

![Abstracts found correctly in every language the article carries, under four configurations of the same parser, each adding one change to the one before it. The previous models, emitting only the first abstract, reach 0.69. Turning the abstract setting on reaches 0.81, adding the retrained page division 0.85, and adding the retrained front matter model 0.89.](./abstracts-by-configuration.png)

<figcaption>Figure 3. Evaluation scores for every abstract an article carries, showing one change at a time. 1.00 is a perfect score.</figcaption>
</figure>

Where an article's abstract appears in more than one language, the parser now finds all of them far more often. On SciELO Preprints, that takes the score from 0.45 to 0.96, and on SciELO Mexico from 0.57 to 0.89. On the PKP manuscripts, the score dips slightly, from 0.96 to 0.95. That's probably noise, and a small cost worth accepting given the gains elsewhere.

<figure>

![Every abstract the article carries, found correctly before and after the retrained models, for each of six corpora. SciELO Preprints goes from 0.45 to 0.96, Open Research Europe from 0.78 to 0.93, SciELO Mexico from 0.57 to 0.89, bioRxiv from 0.83 to 0.92, SciELO Brazil from 0.53 to 0.70, and PKP manuscripts down from 0.96 to 0.95.](./abstracts-by-corpus.png)

<figcaption>Figure 4. Evaluation scores for every abstract an article carries, in each corpus. 1.00 is a perfect score.</figcaption>
</figure>

## Reference lists

References are structured pointers to other articles, provided by the authors in a section of their own at the end of the document. Gathering them correctly allows a large connected graph of articles to be built, which can be used to assess the impact of scientific work.

We improved reference titles from F1 scores of 0.80 to 0.92. The improvement resulted from several models added in the order a document passes through them. As Figure 5 shows, the page division increases reference titles from 0.80 to 0.82, the reference segmenter, which splits the list into individual references, raises them to 0.89, and the citation model, which reads each one, brings them to 0.92.

<figure>

![Reference titles found correctly under four configurations of the same parser, each adding one retrained model to the one before it. The previous models reach 0.80, adding the retrained page division reaches 0.82, adding the reference segmenter reaches 0.89, and adding the citation model reaches 0.92.](./reference-titles-by-configuration.png)

<figcaption>Figure 5. Evaluation scores for the reference titles, showing one change at a time. 1.00 is a perfect score.</figcaption>
</figure>

Furthermore, the evaluation by corpus (Figure 6) shows that, on Open Research Europe, ScienceBeam Parser gains the most by a wide margin, from 0.53 to 0.98.

<figure>

![Reference titles found correctly, before and after the retrained models, for each of six corpora, matched without regard to the order they appear in. Open Research Europe goes from 0.53 to 0.98, bioRxiv from 0.96 to 0.97, SciELO Brazil from 0.86 to 0.92, SciELO Preprints from 0.83 to 0.92, PKP manuscripts from 0.89 to 0.91, and SciELO Mexico from 0.76 to 0.82.](./reference-titles-by-corpus.png)

<figcaption>Figure 6. Evaluation scores for reference titles in each corpus. 1.00 is a perfect score.</figcaption>
</figure>

## The fields we report

In summary, this work has focused so far on the article front matter and its reference list.

<figure>

![What the retrained models improve, field by field, over 280 documents. Titles go from 0.74 to 0.89, one abstract per article from 0.79 to 0.90, every abstract an article carries from 0.69 to 0.89, reference titles from 0.80 to 0.92, and reference DOIs from 0.74 to 0.87.](./what-improves.png)

<figcaption>Figure 7. Evaluation scores for the fields this work has focused on. 1.00 is a perfect score.</figcaption>
</figure>

## A choice of how to run it

ScienceBeam Parser comes with pluggable profiles: predefined models and corresponding settings. Besides the default profile, a client can select a specific profile at request time.

[The profiles documentation](https://github.com/eLifePathways/sciencebeam-parser/blob/main/docs/profiles.md) indicates which to point to and how to select one per request.

- **Recommended**: the profile we currently suggest, with retrained models for the page division, the front matter and both reference stages, plus the abstract setting the results above depend on.
- **Lightweight**: retrained light statistical models, for a deployment on limited resources.
- **Recommended, with computer vision**: vision models for locating figures and tables on the rendered page, at the cost of more computation and latency per document.
- The statistical models that Grobid ships remain available as a baseline.

The configuration is highly flexible: users can extend existing profiles, or add new profiles to allow mixing of different models.

## Getting started with ScienceBeam Parser

The ScienceBeam Parser demo is available at [sciencebeam.org](https://sciencebeam.org). Alternatively, the parser can be [run locally using Docker](https://github.com/eLifePathways/sciencebeam-parser#docker-usage).

For any additional information, please look at the [documentation](https://github.com/eLifePathways/sciencebeam-parser).

## More choices coming soon

A language model trained with reinforcement learning to build JATS step by step can produce it without the cascade of models above—which is a separate line of work here—and, on the same documents, it reads a title more accurately than anything in this post. There are gains in several other fields as well.

It suits a deployment that can work asynchronously or in batches rather than one that must answer immediately, which is the kind of choice the profiles are for. You can't select it yet, but when you can, you'll do so through the same API.

We are developing that approach with the Public Knowledge Project. A post on it will follow on this blog.

## What's next

More training data, and the body of the document.

The models are trained on two open corpora of our own today, and the most direct way to improve them is more data of the same kind. The first place to look is bioRxiv and SciELO Brazil, which we already publish but do not yet train on, and then further data whose licences allow the result to be published.

Most of the work so far has been on the front of a document: its title, authors, abstract and reference list. The body comes next, and figures and tables follow, because locating a figure well depends on reading the surrounding structure rather than looking at the figure alone.

That does not mean the front is finished. It is the part we understand best and where we can still see what is wrong.
