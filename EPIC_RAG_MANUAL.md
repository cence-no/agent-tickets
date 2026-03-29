# RAG Manual Integration & Versioning

## Epic
**ID:** 98
**Title:** RAG Manual Integration & Versioning
**Goal:** Enable analysts to view and test different versions of the RAG manual directly in the UI next to agent configurations.

## User Stories created
1.  **Backend: Schema for Versioned Manuals** (Priority: HIGH)
    *   Update Prisma schema with `ManualVersion` model.
2.  **Backend: Versioned Embedding Generation** (Priority: HIGH)
    *   Update ingestion script to support version tagging and storage.
3.  **Backend: API for Manuals** (Priority: HIGH)
    *   Add endpoints to list and retrieve manual versions.
4.  **UI: Markdown Viewer Component** (Priority: MEDIUM)
    *   Implement markdown viewer in `agents.html`.
5.  **UI: Integrated Split View** (Priority: HIGH)
    *   Show manual next to agent config with split-pane layout.
6.  **RAG Context Selection** (Priority: MEDIUM)
    *   Allow selecting active manual version for RAG inference.
