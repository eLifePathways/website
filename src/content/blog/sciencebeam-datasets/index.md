---
title: "ScienceBeam Datasets: the documents behind ScienceBeam Parser"
date: 2026-12-09T15:30:00Z
summary: "Which documents can we make public?"
image: "./hero.png"
imageAlt: "The ScienceBeam wordmark, with the word Datasets beneath it"
authors:
  - name: Hazal Ciplak
---

[ScienceBeam Parser](/blog/sciencebeam-parser/) converts research PDFs into structured XML. But how do we know how well it works, and what data do we use to train it?

As of 04 December 2026, the datasets include **925 publicly available research articles across four corpora**, hosted on Hugging Face. Roughly the same number of articles are kept private because we can't confirm that their licences allow us to share them.

## What is a ScienceBeam Dataset?

Each document in the datasets comes in two forms:

- **PDF**: The research article in PDF format.
- **JATS XML**: The structured version of the article provided by its publisher.

JATS is a standard XML format for journal articles. It identifies different parts of an article, such as the title, authors, abstract, sections and references.

This gives us something to compare against. We use the publisher's JATS as an *answer key* to measure how accurately ScienceBeam Parser extracts information from PDFs. We can also use it to generate training data.

The datasets bring together articles from six corpora: Open Research Europe (ORE), SciELO Preprints, SciELO Brazil, SciELO Mexico, bioRxiv and PKP.

The publicly available articles cover three languages: English, Portuguese and Spanish.

Each corpus is divided into three sets:

- **Training**: Documents available for generating training data.
- **Validation**: Documents used to evaluate performance during development.
- **Test**: Documents kept separate for final evaluation.

Once a document is assigned to a split, it stays there, even when we add more documents to the corpus.

We also have two private collections of author-submitted Word manuscripts, from PLOS and openRxiv. These are particularly relevant because ScienceBeam is designed to process manuscripts like these, rather than only published articles. Both collections are held under agreement and used for evaluation only.

## How we built the datasets

We started with an earlier collection of research articles gathered from publicly available sources.

Before making the datasets public, we reviewed the documents and identified several issues that could affect the quality of our benchmarks.

For example, we found:

- Editorials and other content that wasn't a research article.
- Documents with missing abstracts or authors.
- PDF and XML pairs that represented different versions or languages of the same article.

Where possible, we corrected the records. Otherwise, we removed them.

We then organised the documents by corpus and licence.

## How we decide what can be public

We read the licence directly from each article's JATS XML rather than assuming that every article in a corpus has the same licence, as most corpora contain a mixture.

Currently, we only publish documents with one of the following licences:

- CC0
- Public domain
- CC BY 3.0
- CC BY 4.0

In practice, **all documents in the current public dataset are licensed under CC BY 4.0**. We use a limited set of licences rather than accepting every open licence, as some have additional requirements that may affect how we share or reuse the data.

If a document's JATS doesn't contain a licence, we keep it private. The private collections include all documents from PKP and SciELO Mexico, along with some from bioRxiv and SciELO Brazil.

We can still use these documents for evaluation where our permissions allow, but we do not redistribute them.

The documents remain the work of their original authors. To make attribution easier, each public corpus includes a list of document titles, authors, DOIs and licences. This list is regenerated with every release to reflect the documents included.

<figure>

![A flow diagram. An article enters as a PDF with its publisher's JATS. The licence is read from the document's own JATS and sends it down one of two paths: public, which anyone can download, covering four corpora, ORE, SciELO Preprints, bioRxiv and SciELO Brazil; or restricted, kept private because of licences, covering PKP, SciELO Mexico and some bioRxiv and SciELO Brazil. Both paths use the same splits: train, which supplies training data for the published models; validation, which supplies the scores; and test, which is held out. A note adds that training data currently comes from two of the four public corpora, ORE and SciELO Preprints.](./dataset-licence.png)

<figcaption>Figure 1. How documents are classified by licence and used for training or evaluation</figcaption>
</figure>

The licence is checked for each document individually. Public documents can be downloaded and used for evaluation, while the training split also provides training data.

## How the dataset is organised

We publish each public corpus as a separate dataset on Hugging Face:

- [Open Research Europe (ORE)](https://huggingface.co/datasets/elifepathways/sciencebeam-dataset-ore)
- [SciELO Preprints](https://huggingface.co/datasets/elifepathways/sciencebeam-dataset-scielo-preprints)
- [SciELO Brazil](https://huggingface.co/datasets/elifepathways/sciencebeam-dataset-scielo-br)
- [bioRxiv](https://huggingface.co/datasets/elifepathways/sciencebeam-dataset-biorxiv)

The datasets can be loaded using the standard Hugging Face datasets library.

Each row contains the article's PDF, its publisher's JATS XML, licence information and DOI. If we've corrected the JATS, we keep both the original publisher version and our updated version.

Each repository also provides documentation explaining its structure, attribution details and a change log recording corrections and removals, including the reasons behind them.

## Why dataset versions matter

When we compare parser results, we need to know whether a score has changed because the model improved or because the evaluation documents changed.

To make this possible, each corpus has numbered releases, and ScienceBeam Parser records the dataset version used for each benchmark.

We follow a simple versioning approach:

- **Major version**: When existing documents are corrected or removed, for example from 2.0.0 to 3.0.0.
- **Minor version**: When new documents are added, for example from 3.0.0 to 3.1.0.

There is one important limitation, though.

For public corpora, we only keep the latest release available for download. When we remove a document, we also delete previous public releases containing it, to make sure the removed content is no longer available through an older version.

As a result, benchmark results from an older public release cannot always be reproduced exactly. Private corpora, on the other hand, retain their previous releases.

## How we manage corrections and changes

The publisher's JATS XML is our reference for evaluating the parser, but it isn't always perfect.

Sometimes the XML and PDF don't match, or a record contains incorrect information.

Keeping the publisher's original XML alongside our corrected version allows us to compare ScienceBeam Parser's output against either one and see what changed and why.

**Every change follows the same workflow: propose, review and release.**

A change starts as a pull request in the relevant corpus repository, with an explanation of why it's needed. It is then reviewed before being included in the next release.

Nothing in the released dataset changes until that release is made.

We currently support three kinds of changes:

- **Corrections**: Updating the JATS or metadata while preserving the original record.
- **Removals**: Removing a document but keeping a record of its identity and the reason for removal, without retaining its content.
- **Additions**: Adding new documents after existing ones.

<figure>

![A three-step flow. Propose: a pull request with a reason. Review: someone checks it and merges. Release: the next release applies it, records it in the change log and gets a new version number. A note beside it adds that nothing in the data changes until a release applies the change.](./change-workflow.png)

<figcaption>Figure 2. One path for every dataset change, from proposal to release</figcaption>
</figure>

Since the first releases in October 2026, we've recorded **26 corrections and 56 removals** across the four public corpora.

Ten documents were removed due to licensing or copyright concerns. For the other 46, we found that the PDF and JATS didn't match.

Most involved third-party material included in otherwise CC BY licensed articles. Examples included maps, figures reproduced from other journals, a cartoon used with permission and copyrighted artwork.

We also found one article containing two conflicting licence statements.

We welcome corrections and feedback from anyone using the datasets. You can open a discussion or submit a pull request in the relevant Hugging Face repository. Contributions go through the same review and release process as our own changes.

## What we've learned so far

One of the biggest surprises was how many licensing issues we found, even in openly licensed articles. Checking the licence recorded in JATS was a good starting point, but it wasn't always enough, as **articles can contain third-party material that we aren't allowed to redistribute**.

We've also learned the importance of keeping a clear history of changes, especially when documents need to be removed. **Managing removals is just as important as managing additions**, particularly when earlier releases may still contain documents we can no longer share.

## Current limitations

First, not all documents represent the type of input ScienceBeam is designed to process. Our main focus is author manuscripts and preprints, but several of the current corpora contain typeset journal articles. We expect the corpus selection to evolve as we add more suitable documents and retire some existing sources.

The published benchmark scores include private documents from some corpora, including SciELO, but not the PLOS or openRxiv collections. This means the scores cannot currently be reproduced using only the public datasets.

Finally, although we have four public corpora, we currently generate training data from only two: ORE and SciELO Preprints.

## What's next?

Our next priorities are:

- **Expand the collection of preprints**: Particularly those available under CC BY and CC0 licences, while continuing to check for third-party content.
- **Use more of the public datasets for training**: Extend training data generation beyond the two corpora currently in use.
- **Introduce a public-only benchmark**: Publish scores calculated using only publicly available documents, alongside our full benchmark, so anyone can independently evaluate the parser on the same data.

We’ll continue improving the datasets as we add more documents and learn from the issues we find. The public datasets are available on [Hugging Face](https://huggingface.co/elifepathways), and we welcome feedback and corrections.
