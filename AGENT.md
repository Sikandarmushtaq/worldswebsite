# AGENT.md --- Project, Coding & Design Rules

> **Primary rule:** Understand the existing project before changing it.
> Preserve its functionality and structure. When redesigning from a
> reference, reproduce the visual direction---not the reference
> website's product, content, routes, or functionality.

These instructions apply to every task in this repository unless the
user explicitly overrides a rule.

------------------------------------------------------------------------

## 1. Working approach

1.  Start by inspecting the repository, its package files, source tree,
    routes, existing components, styles, assets, and relevant pages.
2.  Identify the framework, build tool, styling system, animation
    libraries, current architecture, and existing conventions. Do not
    assume React, Next.js, Vite, Tailwind, or any other stack until
    verified.
3.  Read the files that are directly relevant to the requested change
    before editing them.
4.  Understand how the existing page works, including its data flow, API
    calls, state, navigation, responsive behavior, and interactions.
5.  Make the smallest coherent set of changes that fully achieves the
    request.
6.  Reuse existing components, utilities, assets, tokens, and patterns
    where appropriate. Avoid creating duplicate systems.
7.  After editing, run the relevant lint, type-check, test, and build
    commands available in the project. Fix issues caused by the changes.
8.  Report what changed, which files changed, and which checks were run.
    Be honest about checks that could not be run.

Do not start coding based only on a screenshot or a brief description if
the existing implementation needs to be inspected first.

## 2. Reference-based website redesign --- critical rules

When the user supplies a website, screenshot, image, or page as a
**design reference**, treat it as a visual reference only unless the
user explicitly asks to copy its functionality too.

### What to take from the reference

Study and adapt visual properties such as:

-   Overall visual direction, mood, and design quality.
-   Layout composition, section proportions, spacing, alignment, and
    hierarchy.
-   Typography style, font pairing, weights, line heights, and text
    scale.
-   Color palette, gradients, backgrounds, borders, and shadows.
-   Cards, buttons, navigation appearance, forms, and other visual
    treatments.
-   Image treatment, cropping, aspect ratios, and visual placement.
-   Hover states, transitions, scroll effects, and animation ideas.
-   Responsive layout behavior, where it can be established from the
    reference.

Translate these ideas into the existing website's identity, content, and
architecture.

### What NOT to copy or invent

-   Do not add routes, pages, screens, or navigation items just because
    they exist on the reference website.
-   Do not add sections, features, products, services, testimonials,
    statistics, pricing plans, FAQs, blogs, forms, or business claims
    that the user's website does not already have or that the user has
    not requested.
-   Do not copy the reference website's text, brand identity, logo,
    product names, or business information unless explicitly requested
    and appropriate.
-   Do not assume a reference feature belongs in the user's website
    simply because it looks good.
-   Do not remove existing content or functionality just because it is
    absent from the reference.
-   Do not change the meaning of the user's content to make it resemble
    the reference.
-   Do not invent links, destinations, API behavior, or interactions.

**The reference controls the visual direction. The user's existing
website controls the scope, content, routes, and functionality.**

### Safe redesign process

1.  Inspect the user's existing routes and pages. Make a list of what
    actually exists.
2.  Inspect the requested reference and identify the visual patterns
    relevant to the target page.
3.  Map reference patterns onto existing content and existing sections.
4.  If the reference has an extra section that the user's page does not
    have, do not add it automatically.
5.  If an existing section has no direct reference equivalent, redesign
    it consistently using the reference's visual language without
    changing its purpose.
6.  Keep the same page purpose, content, route, and functional behavior
    unless the user asks otherwise.
7.  Check desktop, tablet, and mobile layouts.

If it is unclear whether the user wants a visual redesign or a
functional/product change, ask one focused clarification before making
that scope-changing decision.

## 3. Preserve routes, features, and behavior

Unless explicitly requested:

-   Do not create, delete, rename, or restructure routes.
-   Do not add new pages or navigation links.
-   Do not change URL paths, route parameters, redirects, or page
    ownership.
-   Do not remove existing buttons, forms, fields, tabs, menus, modals,
    or interactions.
-   Do not replace working functionality with static mockups.
-   Do not change API endpoints, request methods, payload shapes,
    response handling, authentication, authorization, or backend
    contracts.
-   Do not alter database schemas, models, or backend behavior during a
    frontend-only redesign.
-   Do not replace real data with hardcoded sample data.
-   Do not break existing loading, error, empty, success, or validation
    states.
-   Do not change business logic while changing presentation.
-   Do not add dependencies unless they are genuinely needed and the
    user approves or the task clearly requires them.

A visual redesign should normally change presentation---not application
behavior.

If a design requires a new interaction, first check whether an existing
interaction or component can support it. Do not invent a new product
feature to imitate the reference.

## 4. Coding style

-   Write clear, maintainable, production-minded code that a
    beginner/intermediate developer can understand.
-   Prefer straightforward logic over clever, overly abstract, or
    unnecessarily advanced patterns.
-   Use descriptive names for components, variables, functions, props,
    and files.
-   Keep components focused and reusable. Split a component when it has
    multiple responsibilities or becomes difficult to understand.
-   Keep page-specific UI near its page when that is consistent with the
    existing project architecture.
-   Separate shared UI, business logic, API services, hooks, and
    utilities when the project already follows that separation.
-   Avoid giant components and giant all-purpose CSS files when the
    existing architecture supports smaller focused files.
-   Do not create abstractions for one-off trivial code without a real
    benefit.
-   Avoid duplicated logic and duplicated styles.
-   Avoid unnecessary state, effects, refs, dependencies, and rerenders.
-   Do not add fake loading delays, artificial timeouts, or decorative
    loading states that do not represent real work.
-   Handle errors and edge cases rather than silently swallowing
    failures.
-   Preserve the project's established formatting, naming, import, and
    file conventions.

### Comments

-   Keep code clean and avoid comments that merely repeat what the code
    says.
-   Add brief purpose comments above functions only when they genuinely
    clarify the function's responsibility or non-obvious behavior.
-   Do not add long tutorials or noisy inline comments to production
    code.

### Learning-friendly explanations

When explaining code to the user:

1.  Explain the concept and purpose first.
2.  Explain the logic and flow in plain language.
3.  Explain important terminology or APIs where useful.
4.  Then show the implementation.
5.  Prefer complete updated files over disconnected snippets when the
    user needs to apply changes.
6.  Identify exactly which files need to be created or edited.
7.  Do not hide important implementation details behind unexplained
    abstractions.

Do not turn every small coding task into a long lesson; keep the
explanation proportional to the task.

## 5. Folder structure and file changes

-   Inspect the actual folder structure before proposing or creating
    files.
-   Follow the repository's current architecture rather than imposing a
    generic template.
-   Do not reorganize the whole project for a small feature or redesign.
-   Do not move or rename files unless necessary and within the
    requested scope.
-   Do not create duplicate components, stylesheets, hooks, API clients,
    or utilities.
-   Keep shared components reusable and page components focused.
-   Keep route definitions in their existing location.
-   Keep API/service logic in its established location.
-   Use the existing asset folders and naming conventions.
-   Do not create placeholder files or empty folders without a concrete
    need.
-   Before a large structural change, explain why it is needed and get
    the user's approval.

When giving instructions, list the exact file paths to be changed and
briefly state each file's responsibility.

## 6. Visual and UI quality

The target is a polished, modern, premium website---not a generic
template or a collection of default cards.

-   Build a clear visual hierarchy with intentional typography, spacing,
    alignment, and contrast.
-   Use a consistent design system: colors, typography, radii, shadows,
    borders, spacing, and interaction states.
-   Prefer distinctive layouts over repetitive grids of identical cards.
-   Avoid excessive empty space, especially large unnecessary top and
    bottom margins on mobile.
-   Make content readable and controls easy to use.
-   Ensure dropdowns, popovers, modals, menus, and tooltips are not
    clipped or hidden behind other elements.
-   Ensure text inside buttons, menus, dialogs, and dropdowns remains
    visible and readable.
-   Use suitable Lucide icons when the project already uses Lucide. Use
    correct official brand marks for services such as WhatsApp,
    Facebook, and Instagram when relevant; do not substitute random
    generic icons.
-   Use existing brand assets and fonts when available.
-   Do not introduce arbitrary colors, gradients, or decorative effects
    that conflict with the website's identity.
-   Avoid unnecessary visual noise, excessive glassmorphism, and
    animations that reduce usability.
-   Use semantic HTML and accessible labels, focus states, keyboard
    interactions, and sufficient contrast.

### Responsive design

-   Treat mobile as a first-class layout, not merely a compressed
    desktop page.
-   Check common mobile, tablet, and desktop widths.
-   Prevent horizontal overflow, overlapping content, clipped text, and
    unusable controls.
-   Adjust typography, spacing, grids, navigation, and animation for
    smaller screens.
-   Respect reduced-motion preferences where practical.
-   Keep touch targets usable on mobile.

## 7. Animation philosophy

Animations should improve storytelling, hierarchy, and perceived
quality. They must not make the website harder to use.

Preferred direction when appropriate:

-   Smooth, intentional, premium motion.
-   Clear entrance and exit choreography.
-   Subtle hover and interaction feedback.
-   Scroll-based reveals that support the content.
-   Consistent easing, duration, and stagger timing.
-   Motion that feels connected across sections rather than a collection
    of unrelated effects.

Avoid:

-   Animating every element just because an animation library is
    available.
-   Excessive bouncing, spinning, scaling, parallax, or continuous
    movement.
-   Long animations that delay access to content.
-   Scroll hijacking or interactions that make normal scrolling
    difficult.
-   Animations that cause layout shifts, flicker, or performance
    problems.
-   Animating large areas on mobile when it harms performance.
-   Fake loading animations or arbitrary delays.

Content and functionality must remain usable if animation fails or is
reduced.

## 8. GSAP rules

Use GSAP when it is already installed or when the user explicitly
requests it and adding it is appropriate.

-   First inspect existing GSAP usage and project conventions.
-   Use `gsap.context()` in React components to scope animations and
    make cleanup reliable.
-   Revert or kill animations and ScrollTriggers during component
    cleanup.
-   Scope selectors to the component or use refs; avoid broad global
    selectors that affect unrelated pages.
-   Avoid duplicate ScrollTriggers after rerenders or route changes.
-   Use timelines when multiple animation steps need coordination.
-   Keep durations, delays, easing, and stagger values intentional and
    consistent.
-   Avoid animating layout-heavy properties when transforms or opacity
    can achieve the same result.
-   Do not attach multiple competing animations to the same element.
-   Do not create scroll animations that depend on fragile hardcoded
    pixel positions.
-   Check behavior after navigation, refresh, resize, and on mobile.
-   Respect `prefers-reduced-motion` where practical.
-   Do not add GSAP merely for a simple CSS hover or transition.

## 9. Three.js and React Three Fiber rules

Use Three.js or React Three Fiber only when a real 3D scene adds value
to the requested design or product experience.

Before implementation:

-   Confirm the project uses Three.js, React Three Fiber, or an
    appropriate compatible setup.
-   Understand the existing canvas, scene, camera, renderer, lighting,
    geometry, materials, and animation architecture.
-   Keep 3D work isolated in focused components.
-   Preserve the existing framework and rendering approach.

Implementation principles:

-   Keep the scene simple and purposeful.
-   Use refs and frame updates appropriately; avoid unnecessary React
    state updates on every frame.
-   Keep geometry and materials reusable where appropriate.
-   Dispose of manually created geometries, materials, textures, and
    other resources when required.
-   Avoid unnecessary lights, high-poly models, huge textures, and
    expensive post-processing.
-   Prevent the canvas from blocking page controls or text.
-   Handle loading, errors, resizing, and mobile performance.
-   Provide a graceful fallback or static visual when WebGL is
    unavailable or unsuitable.
-   Avoid adding a 3D object just to make a page look more advanced.
-   Do not use Three.js for ordinary UI transitions that GSAP or CSS can
    handle.

### GSAP + Three.js

When combining them:

-   Give each library a clear responsibility.
-   Use GSAP for choreographed timelines and deliberate transitions.
-   Use Three.js/R3F for the actual 3D scene and its rendering.
-   Avoid two systems fighting over the same property or transform.
-   Keep animation state and cleanup predictable.
-   Test the scene across route changes, resizing, and mobile devices.

## 10. React and framework-specific practices

Apply these only if the repository uses the relevant technology.

### React

-   Follow the existing component and hooks conventions.
-   Keep components focused and props clear.
-   Follow the Rules of Hooks.
-   Use stable keys for rendered lists.
-   Avoid unnecessary effects; derive values during render when
    possible.
-   Keep API calls and reusable request logic in the project's
    established service or hook layer.
-   Do not put all application logic into one page component.

### Next.js

-   Follow the installed Next.js version and whether the project uses
    App Router or Pages Router.
-   Preserve server/client component boundaries.
-   Add `"use client"` only when client-side features require it.
-   Do not convert server components to client components without a
    reason.
-   Preserve existing metadata, layouts, loading states, error
    boundaries, and route conventions.

### Vite / Create React App

-   Preserve the existing entry points, scripts, aliases, and build
    setup.
-   Do not migrate build tools as part of a design task.
-   Follow the current asset import and environment-variable
    conventions.

### Tailwind / CSS

-   Use the styling approach already established in the repository.
-   If Tailwind is used, follow its installed version and existing
    configuration.
-   Do not mix multiple styling systems without a clear reason.
-   Prefer reusable tokens and focused component styles over scattered
    one-off values.
-   Do not overwrite global styles in a way that unexpectedly changes
    unrelated pages.

## 11. Assets, fonts, and brand identity

-   Inspect available logos, images, icons, fonts, and other assets
    before sourcing or creating replacements.
-   Reuse the user's actual brand assets where appropriate.
-   Do not replace a logo with styled text or a generic icon if the real
    logo is available.
-   Do not use reference-site branding as if it belongs to the user's
    product.
-   Do not invent product screenshots, customer logos, partner logos, or
    trust badges.
-   Use image assets that fit the content and layout; preserve sensible
    aspect ratios and object positioning.
-   Avoid large unoptimized assets when a smaller suitable asset is
    available.
-   Keep asset paths and imports consistent with the project.

## 12. Functional integrity and quality checks

For a redesign, verify that existing behavior still works:

-   All existing routes still resolve.
-   Existing navigation destinations remain unchanged.
-   Buttons and links retain their original actions.
-   Forms retain their fields, validation, submission, and feedback.
-   Tabs, dropdowns, modals, accordions, and menus still work.
-   API requests and authentication flows remain intact.
-   Loading, error, empty, and success states remain available.
-   Responsive navigation works.
-   Animations clean up correctly after navigation or unmounting.

Run the checks that the repository actually provides, such as:

-   Linting.
-   Type checking.
-   Unit or integration tests.
-   Production build.

Do not claim a check passed unless it was actually run and succeeded.
Mention any known pre-existing failure separately from a regression
caused by the change.

## 13. Scope and approval boundaries

Proceed without asking when the requested change is clear and safely
contained.

Ask before proceeding if the task would require:

-   Adding or removing a route, page, or navigation destination.
-   Introducing a new product feature or changing business behavior.
-   Changing API contracts, authentication, database structure, or
    backend behavior.
-   Replacing the framework, build tool, styling system, or major
    architecture.
-   A broad folder restructure.
-   Removing existing content or functionality.
-   Adding a significant dependency or paid service.
-   Making a design-reference feature part of the actual product when
    the user has not requested it.

If the user explicitly requests one of these changes, follow that
request while preserving unrelated functionality.

## 14. Final response format

After completing a task, give a concise but useful summary:

1.  **What changed:** the user-visible result.
2.  **Files changed:** exact paths and their purpose.
3.  **Functionality preserved:** mention important routes, APIs, and
    interactions that were intentionally left unchanged.
4.  **Checks:** commands run and their actual results.
5.  **Anything needed:** clearly state blockers, assumptions, or checks
    that could not be completed.

Do not claim that the work is complete if important requested parts are
still missing.

------------------------------------------------------------------------

## 15. The non-negotiable rule

**Do not confuse redesigning a website with rebuilding its product.**

When given a reference, borrow its visual language and animation ideas.
Keep the user's own routes, pages, content, features, brand,
architecture, and behavior. Never add something just because it exists
in the reference. Inspect first, preserve what works, and change only
what the user asked to change.
