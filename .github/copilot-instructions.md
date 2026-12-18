# INST 377 Final Project Context

## Project Purpose

This repository is for the INST 377 group final project. The application must be a
Node.js web application deployed to Vercel and submitted through a public GitHub
repository.


## Project Details

Fill in these details as the team decides them:

- Project title: `[TODO]`
- Project description: `[TODO]`
- Target browsers/devices: `[TODO]`
- Team members and repository roles: `[TODO]`
- External data provider: `[TODO]`
- Supabase project/configuration: `[TODO]`
- Vercel deployment URL: `[TODO]`

## Required Technology

- Use the Week 13 template as the starting project structure.
- Use Node.js for the server.
- Use Supabase for database storage and retrieval.
- Deploy the working application to Vercel.
- Use Fetch API calls from the front end to the backend.
- Use contemporary CSS.
- Use at least two front-end JavaScript libraries that provide front-end
  functionality; Axios and other non-front-end libraries do not count.

Do not introduce a different project layout or framework unless the instructor
has approved it.

## Required Application Structure

The application must have at least three pages:

1. Home page
2. About page
3. Project-specific functionality page

The functionality page should be the core application experience and should use
both a REST API and a JavaScript library.

The front end must make at least three Fetch API calls, and all of them must go
through the backend.

## Required Backend API

Author at least three backend endpoints:

- One endpoint retrieves data from Supabase.
- One endpoint writes data to Supabase.
- One endpoint retrieves data from an external provider.

All three endpoints must be used by the front end. Document every endpoint,
including its HTTP method, URL, request body/query parameters, response shape,
and error behavior.

## Documentation Requirements

The repository must include documentation in Markdown:

- The top half of `README.md` should contain:
  - Project title
  - Project description
  - Target browser/device support
  - Link to the Developer Manual
- The bottom half of `README.md` should be the Developer Manual for future
  developers.
- Additional documentation should be saved in `docs/`.

The Developer Manual must explain:

- Installation and dependency setup
- Running the application locally
- Running tests
- Every server API endpoint
- Known bugs and limitations
- A roadmap for future development

## Coding Expectations

- Keep changes focused and explain why a change is needed.
- Follow existing project conventions once a template or codebase exists.
- Do not invent environment variables, API shapes, database schemas, or
  dependencies without checking the repository.
- Prefer small, reviewable edits.
- Add or update tests for behavior that is introduced or changed.
- Validate changes with the smallest relevant test or build command.
- Do not commit secrets. Use environment variables and document required variable
  names without exposing values.
- Keep documentation synchronized with code changes.

## Before Making Changes

1. Inspect the existing repository structure and package scripts.
2. Identify the relevant front-end, backend, and documentation files.
3. Preserve existing behavior unless the requested change intentionally alters it.
4. Explain any assumptions that cannot be verified from the repository.

## Repository Status

The repository currently contains no application files. Do not assume a framework,
folder layout, package manager, or implementation exists. Start from the
instructor-provided Week 13 template when the team adds it.
