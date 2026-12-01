## Phase 1 — Core editing functionality

Finish the basic editing experience before introducing more sophisticated graph operations.

- [x] Node creation, editing and deletion
- [x] Edge creation, editing and deletion
- [x] Markdown editing and rendering
- [x] Local project creation, opening and saving
- [x] Incremental saving
- [x] Basic undo and redo
- [x] Grouped undo and redo
- [x] CodeMirror undo integration
- [x] Keyboard shortcuts
- [x] Resizable graph and document panels
- [x] Project metadata editing
- [ ] improve graph appearance
- [ ] Compact node display
- [ ] Node summaries on hover
- [ ] Close project
- [ ] Autosaving?
- [ ] Build some maps
- [ ] Make a thought-lattice webpage
- [ ] Make a thought-lattice logo (Andre?)
- [ ] Update README.md so people can setup and use the app

## Phase 2 — Graph organization and visibility

      Allow the user to manage complexity without destroying information.

- [ ] Archive and restore nodes through the UI
- [ ] Hide and reveal individual nodes
- [ ] Filter archived nodes
- [ ] Filter nodes by properties
- [ ] Filter edges by relationship
- [ ] Show ancestors and descendants of a node
- [ ] Show immediate neighbors of a node
- [ ] Focus on a selected subgraph
- [ ] Multiple saved views of the same graph
- [ ] Independent node positions and visibility settings for each view
      Multiple graph views are particularly important because the same collection of ideas may have several useful organizational structures.

## Phase 3 — Graph visualization and layout

      Make larger graphs visually manageable.

- [ ] Automatic graph layout
- [ ] Layout direction and spacing options
- [ ] Configurable node appearance
- [ ] Edge appearance and labeling options
- [ ] Multiple node selection
- [ ] Moving groups of nodes
- [ ] Fit selected nodes to viewport
- [ ] Improved placement of newly created nodes

## Phase 4 — Search and navigation

      Make information easy to find as projects grow.

- [ ] Search node titles
- [ ] Search summaries and Markdown content
- [ ] Search edge labels and annotations
- [ ] Navigate from search results to graph nodes
- [ ] Highlight search results in the graph
- [ ] Back and forward navigation history
- [ ] Internal links between nodes in Markdown documents
- [ ] Incoming and outgoing relationship lists in the document panel

## Phase 5 — Knowledge representation

      Develop the features that distinguish Thought Lattice from a general-purpose graph editor.

- [ ] Optional node types, such as observation, question, hypothesis, experiment and conclusion
- [ ] User-defined node types
- [ ] Structured relationship types, such as supports, contradicts, motivates and derives from
- [ ] User-defined relationship types
- [ ] Node tags
- [ ] Hypothesis or claim status, independent of archival status
- [ ] Source references and citations
- [ ] Visual identification of supporting and contradictory evidence
- [ ] Traversal of reasoning chains
- [ ] Identification of unsupported claims or disconnected ideas
      These are proposed features rather than settled requirements. I'd avoid imposing a rigid knowledge representation system before we've explored how the application is actually used.

## Phase 6 — Document capabilities

      Improve the content associated with nodes and edges.

- [ ] Local image attachments
- [ ] Other local file attachments
- [ ] Attachment management
- [ ] Markdown editor toolbar
- [ ] Side-by-side editing and preview
- [ ] Document export
- [ ] Citation management
- [ ] Embedded media support with appropriate privacy controls

## Phase 7 — Synthesis and writing

      Support the transition from investigating a topic to communicating the resulting understanding.

- [ ] Collect selected nodes into an outline
- [ ] Reorder ideas independently of graph structure
- [ ] Create a linear document from graph content
- [ ] Trace statements back to supporting nodes
- [ ] Maintain multiple outlines from the same graph
- [ ] Export outlines and documents as Markdown
      This phase addresses one of the original motivations for the application: using the graph as the basis for writing, rather than simply as a repository of notes.

## Phase 8 — Application usability

- [ ] Recent projects
- [ ] Remember directory handles
- [ ] Persistent application preferences
- [ ] Configurable keyboard shortcuts
- [ ] Light and dark themes
- [ ] Autosaving
- [ ] Offline application support
- [ ] Installable progressive web application (PWA)
- [ ] User documentation

## Phase 9 — Deferred storage robustness

      These are explicitly tabled for now.

- [x] Basic external modification detection
- [ ] Save planning and post-save verification
- [ ] Interrupted-save recovery
- [ ] Write-ahead journal
- [ ] Concurrent editing protection
- [ ] External modification conflict resolution
- [ ] Three-way merging
- [ ] Project backups and recovery
- [ ] Storage schema migration
