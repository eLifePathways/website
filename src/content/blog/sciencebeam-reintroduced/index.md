---
title: "Reintroducing ScienceBeam"
date: 2026-12-09T15:32:00Z
summary: "eLife Pathways is developing ScienceBeam"
image: "./hero.png"
imageAlt: "The ScienceBeam wordmark"
---

## What is ScienceBeam?

ScienceBeam is a free, open-source tool that turns research articles into JATS XML, the structured format that archives, indexes and publishing platforms need. A PDF records where text sits on a page. JATS records what each part is: the title, the authors and their affiliations, the abstract, the sections and the references. ScienceBeam reads PDFs directly and uses machine learning and AI algorithms to extract the information needed to identify a paper's parts.

At its core is [ScienceBeam Parser](https://github.com/eLifePathways/sciencebeam-parser), a Python implementation of the approach used by Grobid (a widely used open-source tool for extracting structure from scholarly documents). It runs a pipeline of small, specialised models—for example, one that divides the page into front matter, body, and references, and others that read the title, authors, and abstract; split the reference list into individual references; and label each one. Because each stage is separate, you can retrain or swap in a different model (statistical, deep learning, or LLM-based) without rebuilding the rest. Whoever deploys it picks a "profile" that balances speed, cost and accuracy. ScienceBeam is MIT-licensed, and the code, trained models and public datasets are all openly available.

## Why is it being reintroduced?

The technology team at eLife has been working on semantic extraction since 2017 in various forms, collaborating with others to unlock the information in scholarly PDFs. When we formed eLife Pathways in February this year, we took on the challenge as part of our grant from Wellcome to continue this work, under a [specific goal](/blog/post-04-06-26/):

> **Co-develop free, open-source tooling:** In partnership with like-minded organisations, we will co-create integrated tools that strengthen open scholarly infrastructure and deliver meaningful impact for the communities they serve. Our first project will be to develop a universal JATS XML conversion solution with the [Public Knowledge Project (PKP)](https://pkp.sfu.ca/).

We approached this problem with an open mind, exploring several techniques, reviewing the latest developments from the open-source community, and working with experts. We explored baseline prompt engineering, fine-tuned open models, reinforcement learning, Stencila's heuristic methods, Grobid's models, and our own hybrid parsing workflows.

Our experimental phase kept bringing us back to the same place: a modular parser built on Grobid’s proven foundations, which we could retrain on more diverse data and extend with newer approaches—including LLMs and reinforcement learning—as separate profiles. That parser is ScienceBeam.

For a deeper dive into the technical side of ScienceBeam, Tech Lead Manager for Data at Pathways, Daniel Ecer, has written [a separate post](/blog/sciencebeam-parser/).

## Collaborator involvement

Although we steward and spend a lot of time on ScienceBeam, it wouldn't be possible without the community's help. Here’s how our collaborators have helped get the tools to the state they are today.

### PKP

ScienceBeam's restart is a partnership with PKP, whose Open Journal Systems (OJS) is used by tens of thousands of journals worldwide. As PKP's Scientific Director Juan Pablo Alperin described it when the partnership was announced, PKP's role is to contribute expertise in document parsing and explore how it can support XML-based production that integrates with the new tools in OJS 3.6.

Much of that expertise comes from [Parth Sarin](https://www.scholcommlab.ca/parth-sarin/) (Stanford University), who has been working with PKP on reference parsing and JATS production. Parth is also the technical lead at [COMET](https://www.cometadata.org/), where they design and build systems for metadata enrichment. Parth's work takes a different route from the parser. It trains a model with reinforcement learning to build JATS XML step by step, inside an environment that guarantees valid XML output, rather than simply prompting a large language model. Early cost estimates based on electricity costs suggest it can run on consumer-grade hardware for a fraction of a cent per article. We plan to make it available in ScienceBeam as its own profile, so it can be combined with other parts of the pipeline such as reference checking. Parth will cover this approach in detail in a dedicated post, coming soon.

Next, PKP is mapping how ScienceBeam fits into journal workflows in OJS, while eLife Pathways builds and runs the service. Together we will evaluate the best insertion points within editorial pipelines (such as initial submission versus the Author Accepted Manuscript stage) and begin live pilot testing with editors and other users on real submissions, using a phased, human-in-the-loop sign-off process.

### OpenRxiv, PLOS and other data providers

ScienceBeam is only as good as the data it's measured against. Our benchmark draws on six corpora: Open Research Europe, SciELO Preprints, SciELO Brazil, SciELO Mexico, bioRxiv and PKP's XML Markup Evaluation Corpus. Of these, 925 openly licensed articles are published on Hugging Face. We're grateful to openRxiv and PLOS, who have been generous and supportive partners throughout. Both have shared collections of author-submitted Word manuscripts—exactly the kind of input ScienceBeam is designed for—and this has been invaluable to our evaluation work. These datasets are held under agreement and used for evaluation only.

Pathways’ Data Engineer, Hazal Ciplak, has written [a detailed post](/blog/sciencebeam-datasets/) about our approach to data, how to access the open training sets, and how it fits into our work with ScienceBeam.

### Grobid

ScienceBeam has been built on Grobid since 2018. Grobid is the widely used open-source tool for extracting structure from scholarly documents. ScienceBeam Parser uses the same building blocks and reads Grobid's model formats directly, so Grobid's published models run unchanged. That compatibility is deliberate. Our new models started from Grobid's training corpus, and our retrained statistical models can be read by Grobid, so improvements flow back to the Grobid community. We're working on doing the same for our deep-learning models.

This autumn, Grobid maintainer [Luca Foppiano](https://github.com/lfoppiano) ([ScienciaLAB](https://www.sciencialab.com)) worked alongside our data team to improve extraction against our benchmark, starting with titles, abstracts, authors, and affiliations, using new training data from the sources mentioned above.

### Stencila

[Stencila](https://stencila.io/) has worked with eLife since 2018, first on Executable Research Articles and then as the conversion engine behind our Enhanced Preprint Platform, which turns JATS XML into accessible web pages for eLife’s journal and other organisations. For ScienceBeam, Stencila brought a different technique: a heuristic, rule-based conversion. Stencila added a Grobid-compatible endpoint so its conversion can be tested alongside ScienceBeam Parser using the same benchmark. Stencila’s founder, [Nokome Bentley](https://www.linkedin.com/in/nokomebentley/), also built a readable "diff" view that shows where an extracted document differs from the publisher's version, in plain document form rather than raw XML. Developers use it to find where extraction goes wrong and adjust the models. We’ll offer this “ScienceBeam Explorer” tool later this year to developers, integrators, and anyone interested in delving deeper into semantic document extraction.

## Early results

Across 280 documents from those six corpora, the retrained models improve the fields this work has focused on, the front of the article and its reference list. The agentic annotator described above is ahead on titles, and the two are close on the other fields shown here. Across the wider benchmark it leads on more fields, such as authors, affiliations and section structure, while the parser currently produces titles in more than one language, which the annotator does not yet.

<figure>

![Five fields scored for three runs, over 280 documents. Titles go from 0.74 with the previous models to 0.89 with the retrained models and 0.96 with the agentic annotator; one abstract per article from 0.79 to 0.90 and 0.90; every abstract the article carries from 0.69 to 0.89 and 0.92; reference titles from 0.80 to 0.92 and 0.93; and reference DOIs from 0.74 to 0.87 and 0.83.](./fields-with-agentic.png)

<figcaption>Evaluation scores for the fields this work has focused on, for three runs. Reference DOIs are over the 140 documents whose published record carries one, the rest over all 280. 1.00 is a perfect score.</figcaption>
</figure>

We will keep training and evaluating the tool as we get more datasets and users.

## More details

### Go deeper

This post summarises our progress to date. Two companion posts cover more of the details:

- **[ScienceBeam Parser: new models, and a choice of how to run them](/blog/sciencebeam-parser/)**: Daniel Ecer explains how the parser works as a chain of specialised models, how we generate training data without hand-labelling, and where the field-by-field improvements came from. It also covers the profiles you can choose between when you run it.
- **[ScienceBeam Datasets: the documents behind ScienceBeam Parser](/blog/sciencebeam-datasets/)**: Hazal Ciplak describes how we built and licence-checked the benchmark, what is public on [Hugging Face](https://huggingface.co/elifepathways), and how anyone can suggest corrections.
- **Parth's post on the reinforcement learning approach**: coming soon, from Parth Sarin, working with PKP.

### Try it with your own article

The quickest way to see what ScienceBeam does is to try it at **https://sciencebeam.org**. Upload a PDF file, or pick one of our example articles. ScienceBeam reads it and shows what it found: the title, authors, affiliations, abstract, sections and references. You can download the result as JATS XML.

We designed the demo so you can try it with your own work without worrying about where it goes:

- Your file is processed on eLife's own systems and is never sent to outside AI services.
- Your file and its result are deleted as soon as processing is complete. We don't keep copies.
- We never use your uploads to train or improve ScienceBeam.

The results are automated, so check them before you use them. The demo shows what ScienceBeam can do, not a finished production service.

### Run it yourself

ScienceBeam is free and open source under the MIT licence. If you'd rather keep everything in-house, the [code is on GitHub](https://github.com/eLifePathways/sciencebeam-parser) with a ready-made [Docker setup](https://github.com/eLifePathways/sciencebeam-parser#docker-usage). The trained models are on [Hugging Face](https://huggingface.co/elifepathways/sciencebeam-sequence-models).

### Work with us

eLife Pathways builds open infrastructure that is free to use, adapt and extend. Free doesn't always mean easy to adopt, though. If you'd like help getting ScienceBeam into your workflow, we can offer:

- **Integration:** connecting ScienceBeam to your journal, preprint server or publishing platform, whether that's OJS, Kotahi or your own system.
- **Hosting and support:** a managed ScienceBeam service, so you get the results without running the infrastructure yourself.
- **Customisation:** training or tuning models for your content, languages or layouts, and adding new parts of the article to what ScienceBeam extracts.
- **Data partnerships:** if you hold openly licensed articles with matching PDFs and JATS XML, contributing them helps ScienceBeam work better for everyone.

Whether you're a journal, a preprint server, a platform provider or a funder, we'd like to hear from you. Email technology@elifesciences.org or visit our [Get involved](https://elifepathways.org/#get-involved) page.
