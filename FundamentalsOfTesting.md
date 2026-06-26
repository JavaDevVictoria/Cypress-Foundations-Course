# Fundamentals of Testing

Personal study notes — Pluralsight course: "ISTQB CTFL: Fundamentals of Testing"
Syllabus reference: ISTQB Certified Tester Foundation Level (CTFL) v4.0, Chapter 1

---

## Table of Contents

1. [What is Testing?](#1-what-is-testing)
2. [Test Objectives and Typical Test Activities](#2-test-objectives-and-typical-test-activities)
3. [Why is Testing Necessary?](#3-why-is-testing-necessary)
4. [Testing and Quality Assurance](#4-testing-and-quality-assurance)
5. [Errors, Defects, Failures, and Root Causes](#5-errors-defects-failures-and-root-causes)
6. [Verification vs Validation](#6-verification-vs-validation)
7. [The Seven Testing Principles](#7-the-seven-testing-principles)
8. [The Test Process and Test Activities](#8-the-test-process-and-test-activities)
9. [Testware](#9-testware)
10. [Roles in Testing](#10-roles-in-testing)
11. [Essential Skills and Good Practices](#11-essential-skills-and-good-practices)
12. [Writing Good Defect Reports](#12-writing-good-defect-reports)

---

## 1. What is Testing?

**Software testing** is a set of activities aimed at evaluating the quality of a software work product and reducing the risk of software failure. It is far broader than simply "running the software and clicking around."

Testing encompasses:

- **Static testing** — reviewing work products (requirements, designs, code) without executing the software.
- **Dynamic testing** — executing the software (or a component of it) and observing its behaviour.

Together, these activities allow a tester to detect defects, evaluate whether stated requirements are met, and provide information that helps stakeholders make release decisions.

### Common Misconceptions

- **"Testing is just running tests."** Running test cases (execution) is only one step. Testing also includes planning what to test, analysing the test basis, designing test cases, preparing test data and environments, and reporting results.
- **"Testing proves the software is correct."** Testing can demonstrate that defects exist; it cannot prove their complete absence (see Principle 1, Section 7).
- **"The tester fixes bugs."** Testers find and report defects. Debugging — locating the root cause and correcting the underlying code — is the responsibility of developers. A tester then re-tests to confirm the fix was effective (confirmation testing) and runs regression tests to ensure nothing else was broken.

---

## 2. Test Objectives and Typical Test Activities Overview

The objectives of testing vary by context (development phase, methodology, risk profile), but the ISTQB syllabus lists these common goals:

| Objective | What it means in practice |
|---|---|
| Evaluate work products | Assess requirements, user stories, designs, and code before and during development. |
| Trigger failures and find defects | Execute the system in ways that expose incorrect, missing, or unexpected behaviour. |
| Ensure coverage of specified requirements | Confirm that every specified behaviour has been tested. |
| Reduce risk of inadequate quality | The earlier defects are found and fixed, the less risk they carry into production. |
| Support informed release decisions | Give stakeholders objective data on quality levels so they can decide whether to release. |
| Build confidence in quality | Passing tests provide evidence (not proof) that the test object behaves as expected. |
| Comply with contractual/regulatory requirements | Many industries (medical, aviation, finance) mandate testing evidence as part of legal compliance. |

A typical test engagement will involve at least these **activity groups** (detailed in Section 8):

1. Test planning
2. Test monitoring and control
3. Test analysis
4. Test design
5. Test implementation
6. Test execution
7. Test completion

---

## 3. Why is Testing Necessary?

### Evaluating Work Products Early

Testing is not limited to the final product. Evaluating requirements, user stories, and design documents before a single line of code is written is one of the most cost-effective quality activities available. Ambiguous or contradictory requirements, if caught at review, cost a few minutes to fix; if they propagate to production they can cost days of rework.

### Early Testing and Defect Prevention

The cost to fix a defect increases significantly the later in the lifecycle it is discovered. A typo in a requirements document that leads to an incorrect system design, which leads to incorrect code, which is then shipped, costs orders of magnitude more to fix than catching that typo during a requirements review. Early testing therefore acts as **defect prevention**, not just defect detection.

### Triggering Failures and Finding Defects

Dynamic testing deliberately exercises the system under conditions designed to expose weaknesses — boundary values, invalid inputs, concurrent users, degraded networks. Testers are looking for situations where the system deviates from expected behaviour (a **failure**). Each observed failure points toward an underlying **defect** that can then be fixed.

### Reducing Risk

Untested software carries unknown risk. Each test that passes reduces uncertainty. Testing does not eliminate risk, but it makes risk visible and manageable: stakeholders can see which areas have been exercised and which have not, and make decisions accordingly.

### Informing Release Decisions

Test reports give decision-makers objective data: how many test cases were run, how many passed, how many defects remain open, what their severity is. Without this data, release decisions are guesswork.

### Building Confidence

A passing test suite, combined with appropriate coverage analysis, builds justified confidence in the quality of the test object. This confidence is evidence-based, not assumption-based.

### Testing Is Not Debugging

This distinction is important:

- **Testing** is the activity of finding failures (observed incorrect behaviour).
- **Debugging** is the developer activity of diagnosing the root cause of a failure (the defect in the code or configuration) and removing it.
- After debugging, a **confirmation test** (re-test) verifies the fix, and **regression testing** checks that the fix has not introduced new problems elsewhere.

Testers and developers collaborate, but these are distinct activities with distinct skills.

### The Cost of Defects in the Real World

Two well-known examples illustrate why rigorous testing matters:

- **Mariner 1 (1962)** — A missing hyphen (or overbar, depending on the source) in a guidance formula caused NASA's Mariner 1 spacecraft to veer off course. The rocket had to be destroyed 294 seconds after launch. A single character-level specification error cost approximately $18 million (1962 dollars).
- **Knight Capital Group (2012)** — A software deployment error left a legacy trading algorithm active alongside a new one. In 45 minutes the algorithm executed millions of erroneous trades, generating a loss of approximately $440 million. The company did not survive as an independent entity. Inadequate pre-deployment testing and a missing rollback procedure were contributing factors.

Both cases demonstrate that defects in critical systems are not just technical inconveniences — they can be catastrophic and irreversible. *Note: these examples do not appear in the ISTQB CTFL v4.0 syllabus and will not be examined directly — they are motivational context only.*

### Making Software Testable

Developers can actively support testing by designing for testability:

- Clear, unambiguous requirements (state your needs precisely).
- Separation of concerns so that components can be tested in isolation.
- Logging and observability hooks so that failures produce diagnostic information.
- Exposed interfaces that allow test automation to interact with the system.

Good testability reduces the cost of testing and improves defect detection rates.

---

## 4. Testing and Quality Assurance

These three terms are often confused or used interchangeably. They are related but distinct:

| Term | Scope | Focus | Examples |
|---|---|---|---|
| **Quality Management (QM)** | Overarching umbrella | All activities that direct and control an organisation's quality objectives. Includes both QA and QC. | ISO 9001; quality policy; quality plans. |
| **Quality Assurance (QA)** | Process-oriented | Providing confidence that quality requirements will be fulfilled. Achieved by ensuring the processes used to develop and test software are adequate and followed. Defect prevention through process improvement. | Process audits; standards compliance; retrospectives; test process improvement. |
| **Quality Control (QC)** | Product-oriented | Evaluating the *product* itself against requirements. Defect detection through inspection and testing. | Test execution; code reviews; acceptance testing. |

**Testing is a form of Quality Control** — it evaluates the actual product (or a work product like a requirements document). However, test results feed back into Quality Assurance: if the same types of defects recur sprint after sprint, the QA process should be adjusted (e.g., adding a code review checklist item, improving the requirements template) to prevent them at source.

The key distinction: QA focuses on getting the process right so defects are less likely to be introduced; QC (including testing) focuses on finding defects that were introduced despite those processes.

---

## 5. Errors, Defects, Failures, and Root Causes

The ISTQB syllabus draws careful distinctions between these four terms:

| Term | ISTQB Definition | Example |
|---|---|---|
| **Error (mistake)** | A human action that produces an incorrect result. | A developer misunderstands a requirements specification and writes logic that inverts a condition. |
| **Defect (fault, bug)** | An imperfection or deficiency in a work product. The flaw that was created by the error and now exists in the work product. | The inverted condition now exists in the source code (or a test case, or a design document). |
| **Failure** | A deviation of the component or system from its expected behaviour, observable at runtime. | A user clicks "Place Order" and the system rejects a valid order because the condition is inverted. |
| **Root cause** | The fundamental reason a defect was introduced. | The requirements document was ambiguous about which orders should be accepted, causing the developer to make a wrong assumption. |

### The Chain

```
Human error  -->  Defect in work product  -->  Failure observed at runtime
```

Not every defect causes a failure immediately — it may lie dormant until a specific set of conditions (input, state, environment) triggers it. Furthermore, some defects may never cause a failure at all — for example, a defect in a code path that is never executed in the deployed context.

### Treat the Cause, Not the Symptom

Fixing the observable failure (e.g., patching the condition check) without addressing the root cause means the same class of defect will recur. Root cause analysis (RCA) asks *why* the defect was introduced:

- Was the requirement unclear? (Fix: improve the requirements process.)
- Was there no code review? (Fix: mandate peer review for that module.)
- Was the developer unfamiliar with the domain? (Fix: training or pair programming.)

Addressing root causes is a Quality Assurance activity; it improves the process to prevent future defects of the same type.

### Not All Failures Come from Defects

Failures can also be caused by environmental conditions: radiation flipping a memory bit, a network outage, an OS patch changing behaviour. Not every failure points to a code defect.

---

## 6. Verification vs Validation

These two concepts are frequently confused. The classic formulation:

| | Definition | Question it answers | Who typically drives it |
|---|---|---|---|
| **Verification** | Confirming that the work product meets its specified requirements. Are we building the product right? | "Does the software do what the specification says it should?" | Testers, developers, reviewers — checking against the specification. |
| **Validation** | Confirming that the work product meets stakeholder needs and intended use. Are we building the right product? | "Does the software do what users actually need?" | Users, product owners, acceptance testers — checking against real-world needs. |

### Why Both Matter

A system can pass every written test (verification) and still be the wrong product (fails validation). For example:

- A login page might correctly implement the specification "accept passwords of 8–20 characters" — but if users routinely use 30-character passphrases (because that is what their password manager generates), the product fails validation even though it passes verification.

Conversely, a product can feel right to users but still contain defects against its specification.

In the CTFL context: **verification** confirms that a work product conforms to its specified requirements — it is performed through both static activities (reviews, inspections, walkthroughs) and dynamic testing (executing the software). **Validation** confirms that the work product fulfils real user needs and is fit for its intended use. Verification asks "did we build it right?"; validation asks "did we build the right thing?" The two are complementary and both are necessary.

---

## 7. The Seven Testing Principles

These principles form the philosophical backbone of the ISTQB approach to testing. Every principle has practical consequences for how testing should be planned and executed.

### Principle 1 — Testing Shows the Presence of Defects, Not Their Absence

Testing can reveal that defects exist, but it cannot prove that no defects remain. Even after extensive testing, it is impossible to guarantee that the software is defect-free. Testing reduces the probability of undiscovered defects remaining in the software, but zero residual defects can never be proven by testing alone.

**Practical consequence:** Do not conclude from a passing test run that the software is correct — conclude only that the tests that were run did not find a defect.

### Principle 2 — Exhaustive Testing is Impossible

Testing every possible combination of inputs, states, and conditions is not feasible for any non-trivial system. Consider a single text field that accepts strings up to 255 characters from a 95-character printable ASCII set — the number of possible inputs alone is astronomical. When multiple fields, states, and execution paths are combined, the combinatorial explosion makes exhaustive testing computationally impossible.

**Practical consequence:** Risk-based testing and prioritisation are essential. Testers must decide what to test based on risk, criticality, and likelihood of defect, not attempt to test everything equally.

### Principle 3 — Early Testing Saves Time and Money

The cost to fix a defect increases significantly the later in the development lifecycle it is found. A defect found during requirements analysis costs far less to fix than the same defect found in system testing, and vastly less than one found in production. This applies both to dynamic testing (testing early builds) and static testing (reviewing requirements and designs before coding begins).

**Practical consequence:** Shift testing left — involve testers from the earliest stages of the project, and review work products (requirements, designs, user stories) before they are handed to developers.

### Principle 4 — Defects Cluster Together (Defect Clustering)

In practice, a small number of modules or features tend to contain the majority of defects. This is sometimes explained by:

- Complexity: some modules are inherently more complex and error-prone.
- Developer unfamiliarity: new or rapidly changing areas of the codebase attract more mistakes.
- Historical defect density: modules that have had many defects in the past often continue to do so.

**Practical consequence:** Testers should use defect data from prior releases and early testing to identify high-risk areas and focus effort there. Risk-based test prioritisation is the practical application of this principle.

### Principle 5 — Tests Wear Out

If the same set of test cases is run repeatedly against a system that continues to evolve, they will eventually stop finding new defects. The system has been "inoculated" against that specific battery of tests — the software has been fixed for those cases, and the tests no longer probe unfamiliar territory.

The pesticide analogy: insects build resistance to a pesticide used repeatedly; you must rotate or evolve your pesticide to remain effective. (Note: the term "Pesticide Paradox" was used in earlier ISTQB syllabi, notably v3. In CTFL v4.0 the canonical principle name is **"Tests wear out"** — the pesticide paradox is useful background context but is not the exam terminology.)

**Practical consequence:** Test cases must be regularly reviewed and updated. New tests must be added to cover new functionality and new risk areas. Avoid always running the same input values. Exploratory testing, which deliberately avoids repetitive scripted testing, is a partial antidote to this principle.

### Principle 6 — Testing is Context Dependent

The same testing approach does not apply equally in all situations. The appropriate strategy, depth, formality, and techniques depend on the context:

- A safety-critical medical device requires far more rigorous, documented testing than a low-risk internal tool.
- An agile team may conduct lightweight exploratory testing in short iterations; a regulated financial system may require formal test plans, reviews, and sign-offs.
- Legal and regulatory requirements (FDA, DO-178C, ISO 26262, GDPR) impose specific testing obligations in certain industries.

**Practical consequence:** Adapt the test approach to the context. There is no single universally correct testing strategy.

### Principle 7 — Absence of Errors is a Fallacy

Finding and fixing defects does not guarantee a useful, successful product. Even a system that is entirely conformant with its specification — with every stated requirement verified and every defect fixed — can still be the wrong product, because the specification itself may not have captured what users actually need. This is a **validation gap**: the product was built right (verification passed) but the wrong thing was built (validation fails).

This principle is closely linked to validation (Section 6). Verification alone is not sufficient; validation against real user needs is equally required. The specification is not infallible — it reflects someone's understanding of user needs at the time it was written, and that understanding may be incomplete, misinterpreted, or simply wrong.

**Practical consequence:** Do not stop at confirming the product matches its specification. Validate that the specification itself captured real user needs. A test suite that only checks conformance to requirements provides no defence against a misguided specification.

*Secondary note:* This principle also encompasses non-functional dimensions — a system that is functionally correct but fails under production load, or is insecure, or unusable, has not fulfilled user needs either. Non-functional testing (performance, security, accessibility, reliability) contributes to validation, but the core message of this principle is the verification/validation gap, not non-functional testing per se.

### Summary Table

| # | Principle | Core idea |
|---|---|---|
| 1 | Testing shows presence of defects, not absence | Testing can never prove zero defects remain. |
| 2 | Exhaustive testing is impossible | Combinatorial explosion makes complete coverage impossible. Prioritise by risk. |
| 3 | Early testing saves time and money | Shift left; find defects before they propagate. |
| 4 | Defects cluster together | Focus effort on high-risk, high-defect-density areas. |
| 5 | Tests wear out | Evolve and refresh test cases; same tests stop finding new defects. |
| 6 | Testing is context dependent | Adapt approach to industry, risk, regulation, and methodology. |
| 7 | Absence of errors is a fallacy | A conformant, defect-free product can still be the wrong product if the specification did not capture real user needs — verification alone is not enough; validation is also required. |

---

## 8. The Test Process and Test Activities

The ISTQB CTFL defines seven groups of test activities. These are not strictly sequential phases — in iterative and agile projects, many activities overlap or occur in parallel. The key point is that all seven groups of activity must happen in some form; what varies is their ordering, formality, and emphasis.

### 8.1 Test Planning

Defines the scope, objectives, approach, and resources for testing. Produces the **test plan**, which includes:

- What will and will not be tested (test scope and out-of-scope items).
- The testing approach and techniques to be used.
- Entry and exit criteria (when testing begins and when it is complete enough).
- Risk assessment and risk-based prioritisation.
- Resource and schedule estimates.
- Roles and responsibilities.

Test planning is a living activity — the plan should be updated as the project evolves and new information becomes available.

### 8.2 Test Monitoring and Control

Ongoing activity throughout the test effort. Monitoring tracks progress against the plan (are we on schedule? are we meeting coverage targets?). Control takes action when deviations are detected (re-prioritise test cases, add resources, escalate risks).

Produces **test progress reports** — regular updates to stakeholders on test status, defect counts, coverage achieved, and outstanding risks.

### 8.3 Test Analysis

"What to test?" Analysis involves examining the **test basis** — the documents and artefacts from which test conditions are derived (requirements specifications, user stories, design documents, acceptance criteria, source code in some cases). The output is a set of **test conditions**: the features, behaviours, or properties that will be tested.

Test analysis also includes identifying testability issues (ambiguous requirements, missing acceptance criteria) and raising them with the appropriate stakeholders.

### 8.4 Test Design

"How to test it?" Test design transforms test conditions into **test cases** and identifies the **test data** needed to execute them. Test design also identifies required test environment components and infrastructure. Test techniques (equivalence partitioning, boundary value analysis, decision tables, etc.) guide how test cases are derived from test conditions.

### 8.5 Test Implementation

"Is everything ready to run the tests?" Implementation covers preparing all the practical elements needed to execute the tests:

- Organising test cases into logical test suites and execution schedules.
- Creating or acquiring test data.
- Setting up the test environment (hardware, software, network configuration, test tools).
- Writing or generating automated test scripts.
- Confirming entry criteria are met before execution begins.

### 8.6 Test Execution

Running the tests and recording the results. This includes:

- Executing test cases (manually or through automation).
- Comparing actual results against expected results.
- Logging the outcome of each test (pass, fail, blocked).
- Raising **defect reports** for failures and unexpected behaviour.
- Re-testing (confirmation testing) once defects are fixed.
- Running regression tests to check for unintended side effects of fixes.

### 8.7 Test Completion

Wraps up testing for a milestone (release, sprint, phase). Activities include:

- Confirming that exit criteria have been met (or that a deliberate decision has been made to release despite open items).
- Archiving testware so it can be reused in future test cycles.
- Producing the **test summary/completion report** — a final record of what was tested, coverage achieved, defects found and their disposition, and a quality assessment.
- Capturing lessons learned and action items for process improvement.
- Handing over testware to the maintenance team.

### Agile and Iterative Contexts

In agile development, these activities still occur but are typically:

- Compressed into shorter timeframes (within a sprint or iteration).
- Less formally documented (lightweight plans, exploratory charters rather than detailed test scripts).
- More collaborative (testers involved in backlog refinement, acceptance criteria authoring, and three-amigos sessions alongside developers and product owners).
- Continuous — regression tests run automatically on every commit rather than as a discrete phase.

---

## 9. Testware

**Testware** is the collective term for all work products produced during the test process. Testware is an asset — it should be managed under version control, linked to the test basis via traceability, and maintained over the life of the product.

### Testware by Activity

| Test Activity | Testware Produced |
|---|---|
| Test Planning | Test plan; risk register; entry/exit criteria. |
| Test Monitoring and Control | Test progress reports; defect trend charts; coverage metrics. |
| Test Analysis | Test conditions; identified testability issues; traceability from test conditions to test basis items. |
| Test Design | Test cases (with expected results); test charters (for exploratory testing); test data specifications (i.e. requirements and specifications for what test data is needed — the actual test data sets are prepared during Test Implementation); test environment requirements. |
| Test Implementation | Test suites; test scripts (manual or automated); configured test environments; test data sets; test database state. |
| Test Execution | Execution logs; defect/bug reports; documented actual results; confirmation test records. |
| Test Completion | Test summary/completion report; action items for process improvement; archived testware; lessons-learned record. |

### Traceability

A key quality attribute of testware is **traceability** — the ability to trace each test condition and test case back to the test basis item (requirement, user story, design element) it covers. Good traceability:

- Demonstrates that all requirements have been tested.
- Enables impact analysis: when a requirement changes, which test cases are affected?
- Supports regulatory compliance evidence.
- Makes it possible to assess coverage gaps quickly.

### Test Environment

The test environment is itself testware. It includes all the hardware, software, network configuration, tools, simulators, and data repositories needed to run the tests. A poorly managed or undocumented test environment is a common source of false failures (tests fail because the environment is broken, not because the system under test is broken).

---

## 10. Roles in Testing

The ISTQB CTFL defines two primary testing roles. It is important to note that **roles are not the same as job titles** — in a small team or agile context, one person may perform both roles, or the roles may shift between iterations.

### Test Management Role

Holds overall responsibility for the test effort. Key responsibilities:

- Defining the test strategy and approach.
- Test planning — scope, resources, schedule, risk.
- Monitoring test progress and controlling deviations.
- Stakeholder communication and reporting.
- Ensuring the test process meets quality and regulatory requirements.
- Supporting and developing the testing team.

This role requires broad perspective: understanding project risk, business priorities, timelines, and resource constraints.

### Testing Role

Hands-on involvement in the technical aspects of testing. Key responsibilities:

- Reviewing and analysing the test basis (requirements, user stories, designs).
- Identifying test conditions and designing test cases.
- Preparing and managing testware (test data, environments, scripts).
- Executing tests and recording results.
- Investigating failures and raising detailed defect reports.
- Collaborating with developers during debugging and confirming fixes.

This role requires depth: technical knowledge of the system under test, testing techniques, and tooling.

### In Agile Teams

In agile contexts, the distinction between roles is often blurred:

- There may be no dedicated test manager; planning and monitoring are shared team responsibilities.
- Developers write unit and integration tests; testers focus on higher-level and exploratory testing.
- The **whole-team approach** to quality (see Section 11) means everyone on the team shares responsibility for quality, not just the testers.

---

## 11. Essential Skills and Good Practices

Effective testers combine technical skills with professional and interpersonal abilities.

### Technical Skills

- **Test techniques** — knowledge of black-box techniques (equivalence partitioning, boundary value analysis, decision tables, state transition testing), white-box techniques (statement and branch coverage), and experience-based techniques (exploratory testing, error guessing, checklists).
- **Technical/domain knowledge** — understanding the system under test, its architecture, the technology stack, and the business domain. A tester who understands what the software is trying to do can design more effective tests and identify more plausible failure modes.
- **Tool proficiency** — test management tools, defect tracking systems, automation frameworks, CI/CD pipelines, performance testing tools, and debugging/diagnostic tools.

### Analytical and Critical Thinking

- **Thoroughness** — systematically working through scenarios rather than stopping when obvious paths are tested.
- **Attention to detail** — the ability to notice subtle discrepancies between expected and actual behaviour, or ambiguities in requirements.
- **Analytical thinking** — breaking down complex systems and requirements into testable conditions; identifying equivalence classes and boundary cases.
- **Critical/sceptical thinking** — questioning assumptions, not taking documentation at face value, considering what could go wrong.

### Communication and Interpersonal Skills

- **Communication skills** — writing clear defect reports, presenting test results to stakeholders, and raising quality concerns without causing conflict.
- **Empathy** — understanding the developer's perspective when raising defects (a defect report that feels like an accusation creates friction; a clear, factual, reproducible report is a gift to the developer). Also understanding the end user's perspective when designing tests.
- **Teamwork** — testing is collaborative. Testers depend on developers (for fixes and environment support), business analysts (for requirements clarification), and product owners (for acceptance criteria). Good testers build these relationships.

### The Whole-Team Approach

In agile and modern development contexts, quality is not the exclusive responsibility of a testing team. The **whole-team approach** means:

- Every team member is responsible for quality within their area of work.
- Developers write unit and component tests as a matter of course.
- Product owners and business analysts write clear acceptance criteria that are directly testable.
- Testers collaborate with the whole team from the earliest stages, rather than being handed finished software to check.
- Retrospectives are used to improve quality processes continuously.

This does not mean testers are redundant — it means testers operate as quality advocates and specialists embedded in the team, rather than as a downstream gate.

---

## 12. Writing Good Defect Reports

*Note: this section supplements later CTFL chapters (test execution and defect management) rather than Chapter 1. It is included here for completeness and practical context.*

A defect report (bug report) is a communication artefact. Its purpose is to give the developer everything they need to understand, reproduce, and fix the defect — with the minimum possible back-and-forth. A poor report wastes everyone's time; an excellent report gets the defect fixed faster and with less friction.

### The What, When, and How Framework

A useful mental model for structuring a defect report:

- **What** — What went wrong? What was observed vs what was expected?
- **When** — Under what conditions did it occur? Which version, environment, state?
- **How** — How can it be reproduced? Step-by-step, reliably.

### Defect Report Checklist

| Field | Description and guidance |
|---|---|
| **Title / Summary** | A concise, specific description of the defect. Avoid vague titles like "Login broken." Prefer "Login rejects valid credentials when username contains a plus sign (+)." |
| **Software version / build** | The exact version number, build identifier, or commit SHA of the software under test. Without this, the developer cannot know whether the bug has already been fixed in a later build. |
| **Link to test basis** | Reference the requirement, user story, acceptance criterion, or design element that the failing behaviour violates. This places the defect in business context and helps prioritise it. |
| **Environment** | Operating system, browser and version, device type, network conditions, database state, or any other relevant environmental detail. A defect that only reproduces in one browser on one OS is a very different defect from one that reproduces everywhere. |
| **Steps to reproduce** | Numbered, concrete, minimal steps that reliably trigger the failure. Each step should be specific enough that someone unfamiliar with the feature can follow them exactly. |
| **Expected result** | What should have happened, according to the requirement or common sense. |
| **Actual result** | What actually happened. Be precise — include error messages verbatim, describe the incorrect behaviour exactly. |
| **Severity** | Technical impact of the defect: how badly does it affect the system? (Critical / High / Medium / Low, or equivalent scale.) |
| **Priority** | Business urgency: how quickly does this need to be fixed relative to other open defects? Severity and priority are not the same thing — a cosmetic defect on the home page of a high-traffic site may be low severity but high priority. |
| **Evidence** | Screenshots, screen recordings, log file excerpts, network traces, or any other artefact that corroborates the failure. Evidence is particularly valuable for intermittent defects. |

### What Makes a Good Bug Report

- **Reproducible** — if the developer cannot reproduce it, they cannot fix it. Invest effort in finding reliable reproduction steps.
- **Specific** — one defect per report. Mixing multiple issues in one report makes tracking and assignment difficult.
- **Neutral in tone** — a defect report describes a system behaviour, not a developer's mistake. Neutral, factual language keeps the relationship constructive.
- **Minimal** — the smallest set of steps that reliably reproduces the failure is more useful than a long scenario with many irrelevant steps.
- **Evidence-rich** — logs and screenshots save the developer from having to reproduce the issue just to understand what happened.

Good defect reports reduce the time between "defect found" and "defect fixed," reduce the number of clarification questions the developer needs to ask, and create a useful historical record of quality issues in the system.

---

*End of notes — ISTQB CTFL v4.0, Chapter 1: Fundamentals of Testing.*
