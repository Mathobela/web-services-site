# Requirements: Web Services Business Website

Derived from the request: "I am a developer. I want to offer services of creating websites for anyone at a price. Create me a website for this business." Edit anything that doesn't match your intent.

## Introduction

A marketing website for a freelance web developer who builds websites for small businesses, freelancers and individuals at fixed prices. Its goal is to turn visitors into quote requests.

## Requirements

### 1. Communicate the offer
**User story:** As a visitor, I want to understand what is offered and who it is for, so I can decide if it fits me.

Acceptance criteria:
1. WHEN the page loads THEN the system SHALL show a headline, a short description and a primary call to action above the fold.
2. The system SHALL list the services offered (business sites, portfolios, stores, landing pages, redesigns, maintenance).

### 2. Show transparent pricing
**User story:** As a visitor, I want to see prices upfront, so I can judge whether I can afford the service.

Acceptance criteria:
1. The system SHALL show at least three packages, each with a price and a feature list.
2. The system SHALL visually mark one package as recommended.
3. WHEN a visitor clicks a package button THEN the system SHALL scroll to the contact form with that package preselected.
4. The system SHALL offer a path to request a custom quote.

### 3. Build trust
**User story:** As a visitor, I want evidence the developer is credible, so I feel safe hiring them.

Acceptance criteria:
1. The system SHALL show a work/portfolio section with project entries.
2. The system SHALL explain the working process in ordered steps.
3. The system SHALL answer common questions (timeline, ownership, payment, hosting, updates) in an FAQ.

### 4. Capture enquiries
**User story:** As a visitor, I want to send my project details, so I can get a quote.

Acceptance criteria:
1. The system SHALL provide a form with name, email, package and project details.
2. IF name, message or a valid email is missing THEN the system SHALL show an error and not submit.
3. WHEN the form is valid THEN the system SHALL store the request on the server so the owner can read it.
4. The system SHALL let visitors compute a live price estimate and attach it to their request.

### 5. Usability and quality
Acceptance criteria:
1. The site SHALL be responsive from 320px to desktop widths, with a collapsible mobile menu.
2. The site SHALL be built with Angular and load content dynamically from an API (not a static page).
3. The site SHALL use semantic HTML, labelled form fields and keyboard-usable navigation.
4. The site SHALL include a page title and meta description for search engines.

### 6. Owner can edit and publish
Acceptance criteria:
1. Brand name, email, prices, portfolio items and copy SHALL be editable in one content file without changing code.
2. The site SHALL be deployable to any host that runs Node.
