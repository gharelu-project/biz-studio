---
name: biz-studio-ui
description: Design, implement, or review EaseYourBiz Studio interfaces, including responsive navigation, forms, workspace controls, and preview flows.
---

# EaseYourBiz Studio UI

Use the existing Iris theme. Use Manrope for headings, DM Sans for body text, and IBM Plex Mono for technical labels where available. Keep the interface light, with indigo accents, readable contrast, and restrained color. Reuse existing components and preserve the established sign-in and demo paths.

Studio hosts multiple products. Group WhatsApp Business features under their own sidebar heading and leave room for other products. Keep workspace switching near the bottom of the sidebar. Make product groups expandable and collapsible so their sub-navigation does not crowd the sidebar. Keep Overview and workspace switching accessible, including on mobile. Keep labels, chevrons, borders, and rounded corners aligned inside controls at all widths.

Design complete states for loading, empty results, validation errors, insufficient access, and success. Forms and dialogs need clear labels, keyboard access, visible focus, and working close and submit actions. Present actions according to the available backend and permissions. Identify UI-only previews and simulated operations in context, and do not present example data as a customer's account data.

For file imports, give users a sample file and explain required column names, show a readable preview and validation feedback, and say when importing is unavailable. For templates, distinguish saved drafts from provider approval and make clear when AI generation or media is preview-only.

Verify the actual browser experience at desktop and narrow mobile sizes. Check for overflow, clipped or floating icons, product group expansion and collapse, workspace switching, empty and populated states, and the requested interaction paths. Preserve user data and existing work when testing.
