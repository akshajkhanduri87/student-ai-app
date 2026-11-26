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

## Tool use

- Use Motion from `motion/react` for purposeful React animation.
- Use Lucide React for icons when appropriate. Keep iconography consistent.
- Add React Bits and Motion Primitives components only when a specific design
  need calls for one. Install or copy only that component and its stated
  dependencies; do not vendor an entire component collection.
- Do not add shadcn/ui unless the founders explicitly change this constraint.
- Use the installed Vercel React and web-design skills as applicable.
- Review licenses and component dependencies before adopting third-party
  source. React Bits is MIT with a Commons Clause restriction: components may
  be used in an application, but may not be sold, sublicensed, or redistributed
  as components on their own.
