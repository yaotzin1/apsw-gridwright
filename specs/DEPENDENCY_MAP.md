# Dependency map

How the modules depend on each other, and what breaks what. Updated at stage 8 of every feature.

## Import direction

```mermaid
graph BT
    subgraph ReactLayer["src/react (Adapter)"]
        Shell["Gridwright shell, useGridwright, parts"]
        Contract["react/addons/* (the add-on contract)"]
        CoreAddons["react/core-addons/* (sorting, selection, pagination, stale notice, search)"]
        FeatureAddons["react/export, filters, layout, tree, virtual, detail, url-sync, navigation, plugins (feature add-ons)"]

        Shell --> Contract
        Shell -. "default add-ons" .-> CoreAddons
        CoreAddons --> Contract
        FeatureAddons --> Contract
        CoreAddons --> Shell
        FeatureAddons --> Shell
    end

    subgraph ViewLayer["src/view, src/conformance (headless view layer, no framework)"]
        ViewModel["table model, node description + allowlist, neutral add-ons, createGridHost"]
        Kit["conformance kit"]
    end

    subgraph PluginsLayer["src/plugins"]
        BuiltinPlugins["filter, search, sort, paginate"]
    end

    subgraph TreeLayer["src/tree"]
        TreeCore["nested set, controller, tree plugin"]
    end

    subgraph DataLayer["src/data"]
        DataSources["local, remote, rest, windowed"]
    end

    subgraph CoreLayer["src/core (Headless Engine - Zero Deps)"]
        Engine["core/engine.ts"]
        CoreTypes["core/types.ts"]
        Pipeline["core/pipeline.ts"]
        CoreExport["core/export/*"]
    end

    subgraph MuiPackage["packages/mui (@apsw/gridwright-mui, workspace package)"]
        MuiViews["muiTheme, muiSorting, muiSelection, muiPagination"]
    end

    subgraph VuePackage["packages/vue (@apsw/gridwright-vue, workspace package)"]
        VueAdapter["Gridwright, useGridwright, renderViewNode"]
    end

    MuiPackage -- "public exports of @apsw/gridwright/react only" --> ReactLayer
    VuePackage -- "public exports of @apsw/gridwright/view only" --> ViewLayer
    ReactLayer --> CoreLayer
    ReactLayer -- "renderNode, adaptViewAddon, shared behaviour" --> ViewLayer
    ViewLayer --> CoreLayer
    Kit --> ViewModel
    PluginsLayer --> CoreLayer
    TreeLayer --> CoreLayer
    DataLayer --> CoreLayer
    ReactLayer --> PluginsLayer
    ReactLayer --> TreeLayer
    ReactLayer --> DataLayer
    Engine -. "default plugins" .-> BuiltinPlugins
```

Feature add-ons import the shell's parts and the contract; the shell imports no feature add-on, and
the core add-ons only as the default list. `tests/smoke/tree-shaking.test.ts` holds that line.

Planned and not built, so not drawn: `plugins/grouping`. It is specified to arrive as a plugin; see
its spec's "Delivery as a plugin" section.

Imports point one way, upward into `src/core`. The single arrow back is `engine.ts` importing
`corePlugins` for its default plugin set; the plugins depend only on core types, so there is no
cycle at the type level.

## Module responsibilities and blast radius

| Module | Depends on | Changing it affects |
| :--- | :--- | :--- |
| `core/types.ts` | nothing | **everything**, and the published type surface. Every change here is a semver event. |
| `core/values.ts` | `types` | sorting order, filter semantics, search matching, default cell text |
| `core/columns.ts` | `types`, `values` | every consumer of a resolved column: engine, stages, adapter |
| `core/query.ts` | `types` | when a refetch happens, and when the page resets |
| `core/errors.ts` | `types` | what a failed grid displays, and what gets retried |
| `core/emitter.ts` | `types` | every listener and plugin |
| `i18n/messages.ts` | nothing | the translation contract. A key change is a semver event for every catalog, including third-party ones. |
| `i18n/translator.ts` | `i18n/messages` | every rendered string, plural selection, number formatting, direction, and how an add-on's string is resolved |
| `locales/*` | `i18n/messages` | the bundled translations only |
| `tree/nested-set.ts` | `core/types` | the interval arithmetic every tree operation rests on |
| `tree/controller.ts` | `tree/nested-set`, `core/errors` | expansion, lazy children, every mutation |
| `tree/plugin.ts` | `tree/controller`, `core/pipeline`, the core stage ids | what a tree grid renders; it suppresses the core filter, search and sort stages rather than replacing the plugin list |
| `tree/columns.ts` | `core/types` | how a column written for a row reads a node |
| `react/tree/*` | `tree/*`, `react/addons`, `react/context`, `react/a11y/tree` | the `treeData()` add-on: the controller, the wrapped source and columns, the cell, the toggle, the row hierarchy attributes |
| `react/plugins/*` | `react/context`, `react/addons`, `core/*` | the `rowActions()` and `inlineEditing()` add-ons, the bubble menu and the editors |
| `react/export/*` | `core/export`, `react/context`, `react/addons` | the `exportMenu()` add-on, the export menu and its scope choice, `markdownReportFormats`, the download and the print frame. The only place an export touches the browser |
| `data/capabilities.ts` | core types | how every built-in source reads a declared `capabilities` object, and what it warns about |
| `react/filters/*` | `react/context`, `react/addons`, `core/types` | the `columnFilters()` add-on: the header filter buttons, the one filter dialog, the clear-all button, and which conditions each column type offers. Writes only through `api.setFilter`, so `core:filter`, the tree stage and every data source see nothing new |
| `core/export/*` | `core/types`, `core/values` | every exported file, and every Markdown report rendered from one. Pure text assembly: no DOM, no engine, no state |
| `grouping/*` | `core/types`, `core/pipeline`, `core/values`, `core/errors` | row grouping and aggregation in the TRANSFORM slot: bucketing, the built-in and custom aggregates, the expansion controller, the data-source wrapper, and the column unwrap helper. Does not suppress filter, search or sort — they run first, on flat rows |
| `react/grouping/*` | `grouping/*`, `react/addons`, `react/context`, `react/parts/slots` | the `grouping()` add-on: group and summary row rendering, the `aggregate` column option, wiring the plugin and the controller to the engine |
| `react/density/*` | `react/addons`, `react/types`, `i18n/messages` | the `density()` add-on: the level in state, `data-gw-density` and `--gw-row-height` on the root through `rootAttributes`, a native select in the toolbar, and the height published through `AddonContribution.rowHeight` for `virtualRows()` to read, so neither imports the other. `state.ts` is the pure resolution and holds no React. Touches no engine state and no query facet; nothing is stored |
| `react/responsive/*` | `react/addons`, `react/types` | the `responsive()` add-on: one `ResizeObserver` on the root (found with `closest`, so it never takes the table wrapper's ref), the width shared through context and `useContainerWidth()`, `data-gw-hidden` on the cells of a width-hidden column, and `data-gw-pins-capped` on the root. Touches no engine state. `media.ts` is `useMediaQuery`, also used by `rowActions()` for the touch trigger. `StackedControls.tsx` is the card layout's sort control and the note for a sort or filter on a hidden column; the card layout publishes `cardLayout`, which `react/navigation` reads |
| `react/loading/*` | `react/addons`, `react/context`, `react/parts/slots` (`renderedColumnsOf`, `columnCountOf`, `extraColumnsOf`), `react/parts/GridColumnGap` | the `loadingIndicator()` add-on and the standalone `Spinner`: the four SVG spinners built from JSX elements, the skeleton rows, and `useDelayed`, the feature's one timer. Contributes `status.loading`, `status.loadingRows` and `aboveTable`; reads `state.status` and nothing else. Imports no feature add-on and is imported by none, and a smoke test pins that naming `Spinner` bundles it and importing the grid does not. A spinner from a library is a component the consumer passes in; the package never imports one. The styles are `.gw-spinner`, `.gw-spin-*` and the extended `.gw-skeleton`, shared with the windowed body's placeholder rows |
| `react/wcag/*` | `react/addons` | the `wcag()` add-on: `data-gw-wcag="aa"` and one `onFocus` handler on the root through `rootAttributes`, and a context (`context.tsx`, `useWcagEnabled()`) that says the mode is on. The stylesheet applies every WCAG 2.2 AA rule under that attribute and nowhere else, so a grid that does not list the add-on is unchanged. `focus.ts` (`keepFocusClear`) is the pure arithmetic over measured rectangles and holds no React. **`react/layout` imports `wcag/context` and nothing else from it** (the picker's move and width buttons render only when the mode is on), so `columnLayout()` does not pull the add-on's code into a bundle that does not list it; a smoke test pins that. Touches no engine state and no query facet. Specified in `specs/wcag-2-2-aa-conformance`, which also reads `react/density` (the sets do not overlap) and `react/navigation` (whose own vertical correction is left alone) |
| `react/layout/*` | `react/context`, `react/addons`, `react/types` | the `columnLayout()` add-on: column widths as CSS custom properties on the table, sticky pinning offsets, the reader's column order, the column picker, and the controller a consumer's own pin control uses. Reordering is `configure` returning the columns in the reader's order, so the engine, global search and every export follow it; the drag is the browser's own, contributed as `draggable` and `on*` handlers the attribute allowlist already permits. Writes visibility through `configure` as `ColumnDef.hidden`, so the engine and every export agree with the reader; publishes its widths and pins as `AddonContribution.columnGeometry` for `virtualColumns()`; `layout.ts` is the pure arithmetic and holds no DOM |
| `react/navigation/*` | `react/context`, `react/addons`, `core/export`, `react/parts/slots`, `react/tree`, `react/virtual`, `core/types` | the `cellNavigation()` add-on: a roving `tabIndex` that makes the grid one Tab stop, and the keys that move it. `useCellNavigation.ts` is the pure part -- which columns a cursor may visit, clamping a stored cursor to cells that still exist, and where a move lands -- and holds no DOM. The add-on reads the tree and the windowed viewport through their own public contexts, from a component it renders into a slot, because `setup` runs before any provider exists. It takes **no** `tableWrapper` ref; it scrolls through `useVirtualScroll` and `useVirtualColumnScroll`, and reads the column window through `columnWindowOf` for the tab-stop fallback. Its id lists and resolved cursor are cached per render, because the cell slots ask for them once per cell. `clipboard.ts` builds the copy from `core/export` (`buildExportTable`, `formatCsv`, `escapeMarkup`) and decides which keydown is a copy shortcut; the copy itself is written in the browser's `copy` event through a `tableAttributes` `onCopy`, never through `navigator.clipboard` |
| `react/url-sync/*` | `core/query`, `core/types`, `react/addons`, `react/context` | the `urlSync()` add-on: the codec between `GridQuery` and URL parameters (`codec.ts`, pure, no DOM), the browser adapter (the only code touching `location` and `history`), and the lifecycle component that writes query changes and applies Back and Forward. Holds no engine state; reads the query through `initialQuery`, `query:change` and `setQuery` like any consumer. A change to `codec.ts` changes every link a reader has already shared |
| `core/virtual.ts` | nothing | which rows a scroll position asks for. Used by the React virtual body and by any consumer with no framework |
| `core/pipeline.ts` | `types` | stage ordering and the capability skip rule |
| `core/engine.ts` | all of core, `plugins` | the whole runtime. Reads `dataSource.capabilities` against the applied query to write the page-scoped warning (`warnOnPageScopedQuery`, `specs/page-scoped-query-warning`); no new import |
| `data/local.ts` | core types | array-backed grids |
| `data/remote.ts` | core types, `errors` | every async source, including `rest` |
| `data/rest.ts` | `data/remote`, `errors` | REST-backed grids and the wire format |
| `data/windowed.ts` | core types, `errors` | any grid whose result set is larger than memory. Owns the block cache and its eviction |
| `plugins/*` | core types, `pipeline`, `values`, `columns` | what the pipeline does in memory |
| `view/node.ts`, `view/attributes.ts` | nothing | the one allowlist: tags, attributes, events and CSS values a node may name, `sanitizeNode`, `mergeAttributes`. Every renderer calls it first, so a change is a security event and a semver event for every renderer |
| `view/addon.ts`, `view/resolve.ts` | `view/node`, `view/store`, `core/errors` | the neutral add-on contract and add-on ordering, suppression and one-owner slots. `react/addons/resolve.ts` re-exports the same functions, so there is one copy |
| `view/behaviour/*` | `core/types`, `view/node` | what sorting, selection and pagination decide, as functions of state and structural events (never a DOM element): `aria-sort`, titles, priority, page selection, row click and `Space`, the range, page sizes, pager focus. **Exported** from `apsw-gridwright/view` and re-exported by `apsw-gridwright/react` |
| `view/addons/*` | `view/addon`, `view/behaviour`, `view/node` | `sorting()`, `selection()` and `pagination()` written once as plain data. The React core add-ons are these adapted (`react/view/adapt.tsx`), and `apsw-gridwright-mui` draws their React form |
| `view/model/*`, `view/host.ts` | `core/engine`, `view/addon`, `view/resolve`, `i18n` | the table as plain data (rows built on request), the live region's sentence, and `createGridHost`, which owns the engine, add-on state and the focus request for a renderer with no hook. The performance rules (`.agents/rules/performance.md` section 8) apply: compute once per render, not per row |
| `view/text-renderer.ts` | `view/node` | `renderToText`, the shortest complete renderer and what DOM-free tests assert on |
| `conformance/*` | `view` (types only) | the scenarios and the `ConformanceDriver` contract. Imports no test library and no framework; a change to a scenario changes what every renderer must do |
| `react/view/*` | `view/*`, `react/addons`, `react` | the React renderer for the view layer: `renderNode` (draws a node after `sanitizeNode`, resolves `focus` by `key` within one drawing), `adaptViewAddon` (a neutral add-on as a `GridAddon`, with its view of the grid cached per context), `toViewEvent` (the lazy `origin`) |
| `react/addons/types.ts` | `react/context` (types), `core/types`, `i18n/messages` | the add-on contract. A change to a slot is a semver event for every add-on, including third-party ones |
| `react/addons/resolve.ts` | `core/errors`, `addons/types` | add-on order, `requires`, `after`/`before`, suppression, one-owner slots, and the attribute allowlist every contributed attribute passes |
| `react/addons/context.ts` | `react/context`, `i18n/translator` | `useAddonMessages`, `addonMessages`, `useGridContributions` |
| `react/core-addons/*` | `react/addons`, `react/context`, `react/parts/*` | the add-ons every grid starts with: sorting, selection, pagination, the stale notice; and search |
| `react/core-addons/*-logic.ts` | `core/types`, `react/addons/types` (types), `react/navigation/cell-control` | what sorting, selection and pagination decide: `aria-sort`, titles, priority, the announcement, page selection, row attributes and the row click, `Space`, the range, page sizes, pager focus. **Exported**, and called by both the native views and `apsw-gridwright-mui`: a change here changes both, and is a semver event for a third-party view built on them |
| `packages/mui/*` | `@apsw/gridwright/react` (public exports only, external at build), `@mui/material` | `@apsw/gridwright-mui`. Changes to the helpers above, to `rootAttributes`, or to the core add-ons' names and messages reach it; its tests re-run the grid's accessibility and core add-on suites against its views, so they fail in the same commit |
| `packages/vue/*` | `@apsw/gridwright/view` (public exports only, external at build), `vue` | `@apsw/gridwright-vue`. Renders `TableModel` and `ViewNode` trees in Vue 3; its tests run all 17 scenarios of `@apsw/gridwright/conformance` |
| `react/useGridwright.ts` | `core/engine`, `data/local`, `plugins`, `react/addons`, `react/core-addons`, `a11y/announcer` | every React grid: add-on setup and `configure`, the engine, plugin reconciliation by name |
| `react/context.tsx` | `react/types`, `labels`, `i18n/translator` | every part and every slot function, which receive this value |
| `react/labels.ts` | `i18n/translator` | the shell's own strings |
| `react/parts/*` | context, core types, `react/a11y/*`, `react/addons/resolve` | the shell: root, toolbar, table, header, body, rows and cells, each rendering the add-ons' contributions. No part imports a feature. The header, the default row and `columnCountOf` render through `renderedColumnsOf`, so a published column window reaches every one of them; `GridTable` sets every contributed wrapper ref |
| `react/parts/GridStaleNotice.tsx` | context | whether a failed refresh over surviving rows is visible at all |
| `react/a11y/rows.ts` | nothing | the ARIA row numbering both bodies and the table render. A change here is visible to every screen reader and to any test asserting on row positions. |
| `react/a11y/announcement.ts` | `a11y/types` | what the live region says, and therefore what a screen reader is told on every settled change |
| `react/a11y/useAnnouncement.ts` | `a11y/announcement`, `a11y/announcer`, `addons/context`, React | when an announcement is made, and which add-on contributor's sentence wins |
| `react/a11y/announcer.ts` | nothing | `instance.announce`, for sentences that are not grid state |
| `react/a11y/tree.ts` | `tree/controller`, `tree/types` | the hierarchy a tree row reports: level, position, set size, expanded |
| `react/detail/*` | `react/context`, `react/addons`, `react/parts/slots` (`columnCountOf`), `react/tree/rowData` (`rowDataOf`), `react/virtual/addon` (one constant) | the `rowDetail()` add-on: an expanded-id set, the toggle column, and the panel contributed through `rowAfter`. Holds no engine state -- expansion changes no query facet -- and unwraps the row so a tree node never reaches `render` or `hasDetail`. Reads `VIRTUAL_ADDON` only to refuse being listed beside it; the tree-shaking smoke test asserts that naming it does not bundle it |
| `react/virtual/useVirtualRows.ts` | `core/virtual`, React | reads the scroll position once per frame and hands it to the core arithmetic |
| `react/virtual/GridVirtualBody.tsx` | `useVirtualRows`, context, `parts/GridBody`, `data/windowed` (one constant) | what a virtualized grid renders, and when the data window moves |
| `react/virtual/addon.tsx` | `GridVirtualBody`, `core/virtual`, `react/addons` | the `virtualRows()` add-on and `useVirtualScroll` |
| `react/virtual/columns.tsx` | `core/virtual-columns`, `react/addons`, `react/parts/slots`, `react/layout/layout` (`pixelWidth`), `react/layout/messages` (one constant) | the `virtualColumns()` add-on and `useVirtualColumnScroll`: reads the scroll position once per frame, renders only when the window's edges move, and publishes the plan as `AddonContribution.columnWindow`. Reads widths from `context.columnGeometry` when `columnLayout()` is listed and sets them itself (fixed layout, header widths) when it is not. Specified in `specs/column-virtualization` |
| `core/virtual-columns.ts` | nothing | which columns a horizontal scroll position asks for (`columnOffsets`, `computeColumnWindow`, `scrollLeftForColumn`). Used by `virtualColumns()` and by any consumer with no framework |
| `react/Gridwright.tsx` | `useGridwright`, context, `parts/*` | the assembled shell, keyed on the add-on names. It imports no feature |
| `styles/styles.css` | nothing | every consumer who imported it, including their overrides |

## The contracts that cross module boundaries

| Contract | Defined in | Implemented by | Consumed by |
| :--- | :--- | :--- | :--- |
| `DataSource` | `core/types.ts` | `data/*`, consumer sources | `core/engine.ts` |
| `DataSourceCapabilities` | `core/types.ts` | every data source | `core/pipeline.ts` |
| `PipelineStage` | `core/types.ts` | `plugins/*`, consumer plugins | `core/pipeline.ts` |
| `GridPlugin` | `core/types.ts` | `plugins/*`, consumer plugins | `core/engine.ts` |
| `GridState` | `core/types.ts` | `core/engine.ts` | `react/*`, consumers |
| `ViewAddon` / `ViewAddonContribution` | `view/addon.ts` | `view/addons/*`, consumer neutral add-ons | `view/host.ts`, `react/view/adapt.tsx` and any other renderer |
| `ViewNode` and the allowlist | `view/node.ts` | `view/model/table-node.ts`, neutral add-ons | every renderer, which calls `sanitizeNode` first |
| `ConformanceDriver` | `conformance/types.ts` | each renderer's test helper | `conformance/scenarios/*` |
| `GridEventMap` | `core/types.ts` | `core/emitter.ts` | plugins, `react/useGridwright.ts` |
| `ResolvedColumn` | `core/types.ts` | `core/columns.ts` | stages, adapter |
| `MessageCatalog` | `i18n/messages.ts` | `locales/*`, consumer catalogs | `i18n/translator.ts` |
| `WINDOW_OFFSET_META` | `data/windowed.ts` | any source answering ranges | `react/virtual/GridVirtualBody.tsx` |
| `TranslateFn` | `i18n/translator.ts` | an external i18n library | `i18n/translator.ts` |
| `RowDetailController` | `react/detail/types.ts` | `react/detail/context.tsx` | `useRowDetail()`: the toggle, and a consumer's own expand-all control |
| `ColumnLayoutState` | `react/layout/types.ts` | `react/layout/*` | `columnLayout({ initial, onChange })`, consumers persisting a layout |
| `ColumnLayoutController` | `react/layout/types.ts` | `react/layout/context.tsx` | `useColumnLayout()`: the picker, the resize handles, a consumer's own controls |
| `ColumnLayoutChange` | `react/layout/types.ts` | `react/layout/context.tsx` | `columnLayout({ canChange })` and `controller.allows`: a consumer's rule about what the reader may rearrange |
| `GroupAggregateFn` | `core/types.ts` | `plugins/grouping/*` (planned) | pipeline stages, consumers |
| `UrlSyncAdapter` | `react/url-sync/types.ts` | `react/url-sync/adapter.ts`, a consumer's router bridge | `urlSync()` |
| `AddonContribution.rootAttributes` | `react/addons/types.ts` | any add-on; `muiTheme()` | `react/parts/GridRoot.tsx` |
| `AddonContribution.columnGeometry` | `react/addons/types.ts` | `columnLayout()` | later add-ons' `setup` through `context.columnGeometry`: `virtualColumns()` |
| `AddonContribution.columnWindow` | `react/addons/types.ts` | `virtualColumns()`, any add-on | `react/parts/slots.tsx` (`columnWindowOf`, `renderedColumnsOf`, `columnCountOf`), and through them the header, rows, table, `grouping` summary row and `cellNavigation()` |

```mermaid
classDiagram
    direction TB
    class DataSource {
        +fetch(query) Promise~QueryResult~
        +capabilities DataSourceCapabilities
    }
    class PipelineStage {
        +name string
        +order number
        +run(rows, query, context)
    }
    class ColumnLayoutState {
        +widths Record~string, number~
        +pinned Record~string, left|right~
        +visible Record~string, boolean~
    }
    class GroupAggregateFn {
        +run(values) any
    }
    class UrlSyncAdapter {
        +read() Partial~QueryState~
        +write(state, replace) void
    }

    DataSource <|.. LocalDataSource : implements
    DataSource <|.. RemoteDataSource : implements
    PipelineStage <|.. GroupingStage : implements
    GroupAggregateFn <.. GroupingStage : consumes
    ColumnLayoutState <.. Gridwright : manages
    UrlSyncAdapter <.. Gridwright : synchronizes
```

A change to any row of that table is a change to the public API, because every one of them is
implementable by a consumer.

## Delivery timeline

The same dependencies as a Gantt chart: each bar runs from the commit that added a feature's spec
directory to the last commit that touched it, grouped by the layer it sits on. A bar's label names
what it builds on. Dates are repository history, so a long bar is a feature that was revised, not
one that took that long.

```mermaid
gantt
    title Feature delivery by layer (spec directory first to last commit)
    dateFormat YYYY-MM-DD
    axisFormat %m-%d

    section Core (headless)
    gridwright-core (engine, pipeline)            :done, core, 2026-09-10, 2026-09-15
    i18n-message-catalog (core)                   :done, i18n, 2026-09-10, 2026-09-15
    tree-data (core)                              :done, tree, 2026-09-10, 2026-09-15
    grouping-and-aggregation (core)               :done, grp, 2026-09-12, 2026-10-09
    view-state-sync (core query)                  :done, vss, 2026-09-12, 2026-09-18

    section Add-on contract
    addon-architecture (core)                     :done, addon, 2026-09-15, 2026-09-15
    unified-options (addon)                       :done, uopt, 2026-09-11, 2026-09-15
    react-only-accessible-state (addon)           :done, a11y, 2026-09-11, 2026-09-15
    agent-compatibility (tooling)                 :done, agent, 2026-09-15, 2026-10-01

    section Core add-ons and data
    multi-column-sorting (addon)                  :done, sort, 2026-09-12, 2026-09-25
    selection-controls (addon)                    :done, sel, 2026-09-12, 2026-09-25
    data-export (core/export)                     :done, exp, 2026-09-12, 2026-09-15
    report-templates (data-export)                :done, rpt, 2026-09-12, 2026-09-15
    column-filtering (addon)                      :done, filt, 2026-09-12, 2026-09-15

    section Layout and virtualization
    column-layout (addon)                         :done, lay, 2026-09-12, 2026-09-16
    column-reordering (column-layout)             :done, reord, 2026-09-16, 2026-09-16
    column-layout-guards (column-layout)          :done, guard, 2026-09-16, 2026-09-21
    responsive-layout (addon)                     :done, resp, 2026-10-02, 2026-10-02
    density (addon)                               :done, dens, 2026-10-08, 2026-10-08
    column-virtualization (column-layout)         :done, cvirt, 2026-10-13, 2026-10-13

    section Interaction
    cell-navigation-and-clipboard (data-export)   :done, nav, 2026-09-12, 2026-10-03
    header-row-navigation (cell-navigation)       :done, hnav, 2026-10-01, 2026-10-01
    row-detail (addon)                            :done, detail, 2026-09-17, 2026-09-17
    row-actions-trigger (addon, responsive)       :done, ract, 2026-09-25, 2026-09-25

    section Planned
    loading-indicators (addon, spinner, skeleton)  :done, load, 2026-10-16, 2026-10-17
    spinner-cell-colors (loading-indicators)       :done, scol, 2026-10-19, 2026-10-19
    refresh-and-expand-indicators (loading, tree)  :done, rexp, 2026-10-19, 2026-10-19
    release-1-0 (parked, preconditions)            :rel10, 2026-12-03, 2026-12-03

    section Tree
    tree-cell-path (tree-data)                    :done, tpath, 2026-10-14, 2026-10-14
    tree-toggle-icon (tree-data)                  :done, ticon, 2026-10-15, 2026-10-15

    section Adapter architecture
    framework-neutral-adapter (view layer, conformance) :active, adapt, 2026-11-01, 2026-11-03

    section Second package and conformance
    mui-integration (core add-ons)                :done, mui, 2026-09-24, 2026-09-25
    wcag-2-2-aa-conformance (density, navigation) :done, wcag, 2026-10-10, 2026-10-11
```

## Build graph

| Entry | Bundles | External |
| :--- | :--- | :--- |
| `dist/index.js` / `.cjs` | `src/index.ts` and everything under core, data, plugins, i18n | — |
| `dist/react/index.js` / `.cjs` | `src/react/index.ts` | `react`, `react-dom`, `react/jsx-runtime` |
| `dist/locales/index.js` / `.cjs` | the translation packs | — |
| `dist/view/index.js` / `.cjs` | `src/view/index.ts`: the view layer | — (framework-free; `check:exports` walks every file it reaches, shared chunks included, and fails on an import of React, MUI or emotion) |
| `dist/conformance/index.js` / `.cjs` | `src/conformance/index.ts`: the scenarios | — (the same check) |
| shared chunk | the core, imported by every entry | — |
| `packages/mui/dist/index.js` / `.cjs` | `packages/mui/src` only | `@apsw/gridwright`, `@apsw/gridwright/react`, `@mui/*`, `@emotion/*`, React. A workspace package with its own version; its declarations import the grid's types rather than copying them |
| `packages/vue/dist/index.js` / `.cjs` | `packages/vue/src` only | `@apsw/gridwright`, `@apsw/gridwright/view`, `vue`. A workspace package with its own version; its declarations import the grid's types rather than copying them |

The locales are a separate entry so a consumer pays only for the packs they import. Folding them
into the core entry would put five translations in every bundle that uses the grid in English.

The shared chunk is load-bearing. Without `splitting: true` each entry carries its own copy of the
engine, and `GridwrightError` becomes two classes: `instanceof` then fails for anyone who imports
it from one path and catches it from the other, while every test still passes.
`scripts/check-exports.mjs` compares module identity across the entries specifically to catch that.

## External dependencies

**Runtime: none.** `dependencies` is empty and the packaging audit fails the build if it is not.

**Peer, optional:** `react` and `react-dom`, `^18 || ^19`, needed only for `@apsw/gridwright/react`.

**`@apsw/gridwright-mui`:** no runtime dependencies either. Peers: `@mui/material` `^7 || ^9`, React,
and `@apsw/gridwright` `^0.24.0` (optional in the manifest, so the workspace does not install the
published grid beside the source; its range is still enforced whenever the grid is installed).

**`@apsw/gridwright-vue`:** no runtime dependencies. Peers: `vue` `^3.4.0 || ^3.5.0`,
and `@apsw/gridwright` `^0.24.0` (optional in the manifest).

**Development:** TypeScript, tsup, Vitest, Testing Library, ESLint, jsdom, `vue`, and for the MUI package
`@mui/material` 9 with `@emotion/react` and `@emotion/styled`. None reaches any published
tarball.

## Repository tooling

| Script | Reads | Writes | Enforced by |
| :--- | :--- | :--- | :--- |
| `validate-skills.mjs` | `.agents/skills/**` | — | pre-commit, CI |
| `sync-claude-skills.mjs` | `.agents/skills/**`, `workflow.ai.yml` | `.claude/skills/**` | pre-commit, CI |
| `sync-agent-docs.mjs` | `workflow.ai.yml` | `AGENTS.md` block, `GEMINI.md` | pre-commit, CI |
| `install-hooks.mjs` | `.githooks/` | git config | run once per clone |
| `check-exports.mjs` | `package.json`, `dist/**` | — | `npm run verify`, CI |
| `serve-example.mjs` | `dist/**`, `examples/**` | — | run by hand: `npm run example` |

`workflow.ai.yml` is upstream of `AGENTS.md`, `GEMINI.md` and `.claude/skills/`. Editing any of
those three directly is a defect: the next sync overwrites it, and CI fails first.
