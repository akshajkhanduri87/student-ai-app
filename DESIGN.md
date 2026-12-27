# Design standards

The visual identity is intentionally **not finalized**. Do not select or imply
final branding, a logo, or a permanent color palette without a separate team
decision.

## Design direction

Build an original, polished product experience. Aspire to the quality and
craftsmanship of Linear, Raycast, Craft, Stripe, Vercel, Notion, Arc, and Framer
without copying their interfaces or treating them as one combined design
system.

Prioritize:

- Distinctive, highly legible typography and a clear hierarchy.
- Deliberate spacing, alignment, and responsive composition.
- Purposeful animation and useful, tactile microinteractions.
- Accessibility, keyboard support, readable contrast, and reduced-motion
  preferences.
- Professional finish across realistic desktop and mobile viewports.

Avoid generic AI-generated layouts, unnecessary gradients, excessive
glassmorphism, repetitive card grids, and excessive rounded corners. Choose
visual treatments to serve the content and product task, not as decoration.

### Workspace and marketing

The student workspace puts the next useful action first. Prefer compact
navigation, scannable dates and statuses, and quiet surfaces that support
frequent use. The marketing site can give more room to expressive type,
visual storytelling, and motion, with the same accessibility requirements.

### Shared foundations

- **Type:** Choose sizes and weights by role. Keep reading text legible,
  give related labels consistent treatment, and use tabular numerals when
  comparing counts or dates. Avoid headline sizes that push tasks out of view.
- **Color:** Use semantic roles for backgrounds, text, borders, focus, and
  task status. Check contrast in every supported appearance. Pair status
  color with a text label and keep brand decisions provisional.
- **Spacing and layout:** Group related information, align equivalent
  edges, and use a consistent spacing scale. Let content drive the
  breakpoint and reading order. Check narrow widths, long text, and zoom.
- **States and motion:** Design hover, keyboard focus, loading, empty, error,
  and disabled states. Animate meaningful feedback or spatial changes,
  honor reduced motion, and keep common actions quick.
- **Content:** Use realistic fictional examples. Label previews and sample
  counts, and omit controls or statistics that do not have a real purpose.

## Inspiration and research

Before a major frontend implementation, review relevant examples from this
reference set. Select references for the surface being designed, note what
works, and adapt patterns rather than copying them.

- [Awwwards](https://www.awwwards.com)
- [Mobbin](https://mobbin.com)
- [Godly](https://godly.website)
- [Refero](https://refero.design)
- [Land-book](https://land-book.com)
- [Layers](https://layers.to)
- [21st.dev](https://21st.dev)
- [React Bits](https://reactbits.dev)
- [Motion Primitives](https://motion-primitives.com)

Use Awwwards, Godly, and Land-book for composition and typography.
Use Mobbin and Refero for task flows and navigation, Layers for interface
exploration, and 21st.dev for component discovery. Note inaccessible
or subscription-only references without treating them as reviewed.

For the workspace, study how Linear, Raycast, Notion, Notion Calendar,
Craft, Superhuman, Todoist, and Arc organize recurring work. For hierarchy,
feedback, and presentation, study Vercel, Stripe, Framer, and Figma.
Record the principle worth adapting and apply it to our student workflow.

## Frontend review standard

Every major frontend implementation must be inspected in a browser before it is
considered complete. Review the rendered result at desktop and mobile sizes,
check relevant light and dark appearances, and verify keyboard interaction,
accessibility, responsive behavior, and reduced-motion behavior where
applicable.

Run an Impeccable design critique on the implemented surface before finalizing
major UI work. Address material findings or document why a finding does not
apply. A successful build or a code-only review is not a substitute for visual
inspection.

For each major feature:

1. Define the student problem, intended workflow, and success criteria.
2. Review relevant references and choose a direction. Compare existing
   project components and approved sources before adding anything new.
3. Implement using the project's tokens and customize adopted components.
4. Run the app locally. Use isolated Chrome DevTools MCP to inspect the
   rendered page, capture desktop and phone views, and test interactions.
5. Critique with Impeccable and refine the result. Verify keyboard
   navigation, contrast, focus, fallback states, responsive behavior,
   reduced motion, and performance, then run the repository checks.

## Tool use

- Use Motion from `motion/react` for purposeful React animation.
- Use Lucide React for icons when appropriate. Keep sizes, stroke weights,
  and alignment consistent across controls with the same role.
- Use 21st.dev for discovery. Review source and dependencies, then adapt
  the selected component to the existing code and visual system.
- Add React Bits and Motion Primitives components only when a specific design
  need calls for one. Install or copy only that component and its stated
  dependencies; do not vendor an entire component collection.
- Do not add shadcn/ui unless the founders explicitly change this constraint.
- Use the installed Vercel React and web-design skills as applicable.
- Review licenses and component dependencies before adopting third-party
  source. React Bits is MIT with a Commons Clause restriction: components may
  be used in an application, but may not be sold, sublicensed, or redistributed
  as components on their own.
