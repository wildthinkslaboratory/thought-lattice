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
- [x] nodes added to center of panel
- [x] Close project
- [x] Compact node display
- [x] Build some maps
- [x] Make a thought-lattice webpage
- [x] Make a thought-lattice logo (Andre?)
- [x] Update README.md so people can setup and use the app
- [x] Node summaries on hover
- [x] add a local assets folder to project for images
- [x] node view should be saved as part of project
- [x] colored node scheme
- [x] select and drag a set of nodes
- [x] refine edges entry and exit positions to accomodate cycles
- [x] add labels for floating edges
- [x] right click to add node
- [x] be able to reconnect edges to different nodes without losing content
- [ ] control keys for edit and preview modes of editor
- [ ] copy and paste nodes
- [ ] add a graph annotation
- [ ] add thought-lattice to my personal page
- [ ] make a tutorial or help document
- [ ] simple graph export to markdown?
- [ ] create a process for managing detached nodes
- [ ] grayout or hide subgraphs
- [ ] improve graph appearance (themes?)
- [ ] a way of dating content (by node?, by parts of content?)
- [ ] Autosaving?
- [ ] add drag and drop an image into markdown
- [ ] select a set of nodes and edges and create a new project from them
- [ ] Visible, muted and hidden states stored in GraphViewSettings.

## Node classification

- [x] Project-level tag definitions with user-defined names and colors.
- [x] A collapsible tag panel that also serves as a legend.
- [x] One optional tag per node.
- [ ] Bulk tag assignment for selected nodes.
- [ ] Automatic filtering of incident edges.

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

## Graph Visualization

### Phase 1 — Information Density

- [x] Implement the View dropdown menu.
- [x] Introduce a GraphViewSettings data structure independent of project history.
- [x] Implement three node display modes:
  - [x] Expanded: title and summary.
  - [x] Compact: title only.
  - [x] Structural: small graphical representation without persistent text.
- [ ] Display node summaries on hover.
- [ ] Add a toggle for edge labels.
- [ ] Allow individual nodes to be expanded while in compact mode.
- [ ] Ensure node resizing updates edge attachment points correctly.
- [ ] Preserve node positions, selection, and viewport when switching views.

### Phase 2 — Visual Organization

- [ ] Allow users to assign colors to nodes.
- [ ] Allow users to assign colors to edges.
- [ ] Highlight edges connected to the selected node.
- [ ] Improve edge visibility with shadows, contrast, and line styling.
- [ ] Implement archived node functionality.
- [ ] Add a toggle to show or hide archived nodes.
- [ ] Add a toggle to hide isolated nodes.
- [ ] Allow unfocused node and edge labels to be visually subdued.

### Phase 3 — Graph Exploration and Focus

- [ ] Highlight the immediate neighbors of a selected node.
- [ ] Highlight all upstream nodes and edges (ancestors).
- [ ] Highlight all downstream nodes and edges (descendants).
- [ ] Highlight both upstream and downstream relationships.
- [ ] Implement neighborhood views with configurable graph distance.
- [ ] Allow unrelated nodes and edges to be faded or hidden.
- [ ] Allow users to select two nodes and highlight all directed paths between them.
- [ ] Provide a simple way to exit focus mode and restore the full graph.

### Phase 4 — Search and Filtering

- [ ] Search node titles.
- [ ] Search summaries and document content.
- [ ] Search edge labels and annotations.
- [ ] Highlight search results within the graph.
- [ ] Navigate between search results.
- [ ] Filter by node color.
- [ ] Combine search, filtering, and focus modes.
- [ ] Optionally include archived nodes in searches.

### Phase 5 — Layout and Navigation

- [ ] Implement automatic hierarchical layout.
- [ ] Implement automatic force-directed layout.
- [ ] Implement automatic layout of a selected subgraph.
- [ ] Fit the viewport to a selected subgraph.
- [ ] Implement semantic zoom.
- [ ] Allow users to save and restore alternative graph layouts.

### Phase 6 — Subgraph Abstraction

- [ ] Allow multiple nodes to be selected.
- [ ] Create named groups of nodes.
- [ ] Visually distinguish groups.
- [ ] Collapse a group into a single representative node.
- [ ] Represent connections between collapsed groups and external nodes.
- [ ] Expand collapsed groups.
- [ ] Allow nested groups.
- [ ] Allow a group to have its own title, summary, and document content.
