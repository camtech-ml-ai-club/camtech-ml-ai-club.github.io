# Curriculum, Academic Year 2026–2027

We are an applied, project-based club. Every term, each team builds something real and presents it to the club for feedback. There are no exams or grades.

When members join, they choose a path:

| Path | Who it is for | End-of-term output |
|---|---|---|
| **Learn Machine Learning** | Members without a project of their own yet | The term's output, done on a practice dataset |
| **Train Your Project Model** | Members who already have a project and data (for example from an internship or a course) | A working model for their own project |
| **Both** (recommended) | Most members | The term's output, done on their own project |

Year 1's kick-off is compulsory whatever path is chosen. Members can switch path at the start of any term. Year 2 and Year 3 students without an ML background can join the Year 1 fundamentals sessions.

## Calendar

The club follows the CamTech academic calendar and pauses during mid-terms, finals and holidays.

| Dates | Phase |
|---|---|
| 21 Dec 2026 – 22 Jan 2027 | **Kick-off** (intro workshop for all years on Sat 19 Dec) |
| 15 Feb – 29 May 2027 | **Term 2** (Year 1: Data focus · Year 2: Neural networks · Year 3: AI safety) |
| Around Sat 20 Mar 2027 | Peer advice session |
| Sat 15 May 2027 | Term 2 presentations and feedback |
| 14 Jun – 4 Sep 2027 | **Term 3: Build** |
| Sat 21 Aug 2027 | Build presentations and feedback |
| From about Oct 2027 | Competitions and project-based learning (to be confirmed) |

Regular sessions: workshops on Saturdays, 2:00–4:00 PM, and Q&A on Thursdays, 5:00–6:00 PM, every two weeks.

## Year 1: project-first fundamentals

Year 1 members pick a project first. Then we teach the fundamentals that project needs.

**Kick-off (Dec 2026 – Jan 2027)**
- Form a team, pick a project and a dataset.
- Learn Python, pandas and notebook basics, using AI as a coding partner.
- Learn regression vs classification, train one baseline model and score it (accuracy or F1, or RMSE).
- Draw the pipeline on one page.
- *Output:* a one-page problem statement, a dataset with its source recorded, one baseline model with its score, and a presentation.

**Data focus (Feb – May 2027)**
- Supervised and unsupervised learning, regression and classification.
- Exploratory data analysis (EDA) and cleaning on their own data: duplicates, outliers and missing values.
- Train/test splits and data leakage, so teams can prove the cleaning helped.
- *Output:* a clean dataset with a data card, a before/after score against the kick-off baseline, and a presentation.

**Build: how to improve accuracy (Jun – Sep 2027)**
1. Cross-validation and overfitting.
2. Feature engineering.
3. Out-of-fold predictions and a meta learner (stacking).
4. Automated supervised and unsupervised machine learning, with teams directing AI agents to run the pipeline.
- *Output:* a "score ladder" for a new short project: baseline, then feature engineering, then stacking, then the automated run, all measured the same way.

## Year 2: applied project development

**Kick-off (Dec 2026 – Jan 2027)**
- Regression, classification, loss functions, gradient descent and L1/L2 regularization.
- Evaluation metrics and cross-validation, so every model is scored the same way.
- Unsupervised learning: clustering and dimensionality reduction.
- Building an end-to-end pipeline, and an introduction to automated ML.
- *Output:* each team applies these to its project, reports a cross-validated score and presents.

**Neural networks (Feb – May 2027)**
- Neural networks, activation functions, and backpropagation worked out by hand on a small network.
- Training tools: dropout, batch normalization, early stopping and the Adam optimizer.
- CNNs for images and RNNs for sequences (autoencoders optional).
- Each team picks one direction: **computer vision** or **text classification**, and uses pre-trained models for it.
- *Output:* a neural network project for images or text, and a presentation.

**Build (Jun – Sep 2027)**
- Transformers and attention, and modern embedding tools.
- Pre-training vs fine-tuning: fine-tune a small pre-trained transformer.
- Improving accuracy: ensembles and stacking, and error analysis.
- MLOps basics: packaging, deploying and monitoring a model.
- Reinforcement learning as optional self-study.
- *Output:* each team applies this to its project or a competition and presents its approach.


## Year 3: reproducible models and mentoring

**Kick-off (Dec 2026 – Jan 2027)**
- Trainers help each team train a model for its own project.
- Statistical models, learned by simulation first:
  - Monte Carlo simulation
  - time series forecasting (trend, seasonality, forecast)
  - Bayesian inference (optional)
- Reinforcement learning and generative AI.
- Every model follows the same method: simulate data with a known answer, fit, check, backtest on real data, and beat a simple baseline.
- *Output:* one simulation, forecast, reinforcement learning result or generated sample, checked against a baseline, and a presentation.

**AI safety (Feb – May 2027)**
- Improve the quality of the project's training data.
- Build a small transformer (millions of parameters) from scratch to see the training loop, the loss curve and where it breaks.
- AI safety topics:
  - alignment
  - robustness to adversarial inputs
  - interpreting a model's decisions
  - fairness and bias
  - when to trust AI
  - ethical deployment
- Preventing misuse:
  - flag risky content with a classifier on embeddings
  - detect harmful prompts by clustering
  - fine-tune a small open model to refuse misuse
- *Output:* a from-scratch transformer, and one safety check on their own project (a bias check, an adversarial test or a misuse filter).

**Build (Jun – Sep 2027)**
- One competition or hackathon entry, with a short write-up.
- Their best model made **reproducible**: code on GitHub, a fixed random seed, a requirements file and a README, so anyone can rerun it.
- Mentoring: a check-in with a Year 1 team on their build project.
- A showcase of their competition approach and final model to all years.

## Rules for every team

- Keep an **AI-use log**. AI tools are welcome as study and coding partners.
- Every member can explain the team's code and decisions in a 2–3 minute Q&A.
- Record each dataset's source and licence. Do not collect or share personal data without consent. Note known bias, imbalance or gaps in a data card.

## Tools we use

Python · Jupyter / Google Colab · pandas · matplotlib · scikit-learn · PyTorch · Hugging Face · Git and GitHub

---

© 2026 CamTech Applied ML & AI Club. This curriculum is licensed under [CC BY-ND 4.0](https://creativecommons.org/licenses/by-nd/4.0/): you may share it with credit, but you may not share changed versions. See [Content licence](LICENSE-CONTENT.md).
