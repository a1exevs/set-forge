import { Linter } from 'eslint';

import { jsxCallbackSelectors, namedPropsSelector } from './return-type-rule';

/** A top-level `const` that is not a component (`const X: FC<Props> = ...`). */
const nonComponentConst =
  'VariableDeclarator:not([id.typeAnnotation.typeAnnotation.typeName.name=/^(FC|FunctionComponent)$/])';

const constSelector = `Program > VariableDeclaration > ${nonComponentConst}, Program > ExportNamedDeclaration > VariableDeclaration > ${nonComponentConst}`;

const functionSelector = 'Program > FunctionDeclaration, Program > ExportNamedDeclaration > FunctionDeclaration';

const declarations = (selector: string): string =>
  `Program > ${selector}, Program > ExportNamedDeclaration > ${selector}`;

const noConstants = {
  selector: constSelector,
  message:
    'No constants in a ui file — move them to the config/ segment of the slice (`@shared/config` in shared). ' +
    'Components are `const X: FC<Props>`.',
};

const noFunctions = {
  selector: `${functionSelector}, Program > ExportDefaultDeclaration > :matches(FunctionDeclaration, ArrowFunctionExpression, FunctionExpression)`,
  message: 'No functions in a ui file — logic and hooks go to model/ (with a test), generic helpers to lib/.',
};

const noInterfacesOrEnums = {
  selector: declarations(':matches(TSInterfaceDeclaration, TSEnumDeclaration)'),
  message: 'No interfaces/enums in a ui file — props are `type Props`, domain types live in model/.',
};

/** styling-guidelines: runtime values reach styles only as CSS custom properties through `cssVars()`. */
const noInlineStyles = {
  selector:
    "JSXAttribute[name.name='style'] > JSXExpressionContainer > :not(CallExpression[callee.name='cssVars']), JSXAttribute[name.name='style'] > Literal",
  message:
    'No inline styles — put them in the module stylesheet; pass a runtime value as a CSS variable: ' +
    "`style={cssVars({ '--progress': `${n}%` })}` + `width: var(--progress)`.",
};

/**
 * component-architecture: presentation components take props only — no hooks. State, router and store hooks live
 * in `*-logic-layer.tsx` / `*-data-layer.tsx` (and context providers, `*-provider.tsx`).
 */
const noHooksInPresentation = {
  // Imports too, not only calls: `import { useWorkoutListsQuery as lists }` + `lists()` would hide the call.
  selector:
    "CallExpression[callee.name=/^use[A-Z]/], CallExpression[callee.property.name=/^use[A-Z]/], CallExpression[callee.object.property.name='use'], ImportSpecifier[imported.name=/^use[A-Z]/]",
  message:
    'Presentation components take props only — move hooks to the logic layer (`*-logic-layer.tsx`) or, for ' +
    'queries and stores, to the data layer (`*-data-layer.tsx`).',
};

/** component-architecture: logic layers hold state and handlers; stores and query hooks belong to the data layer. */
const noStoresOrQueriesInLogic = {
  // Calls and imports: an aliased import would hide the call. Every hook of an entity (server state, its cache)
  // or a feature (an action with a mutation) is data-layer business, whatever its name.
  selector: [
    String.raw`CallExpression[callee.name=/^use\w*(Query|Mutation|Store)$/]`,
    "CallExpression[callee.object.property.name='use']",
    String.raw`ImportSpecifier[imported.name=/^use\w*(Query|Mutation|Store)$/]`,
    'ImportDeclaration[source.value=/^@(entities|features)\\//] > ImportSpecifier[imported.name=/^use[A-Z]/]',
  ].join(', '),
  message:
    'Logic layers get server state, stores and feature actions through props — use query/mutation/store hooks ' +
    'and entity/feature hooks in the data layer.',
};

/** A top-level component declaration (`const X: FC<Props> = ...`) whose name does not match `pattern`. */
const componentNamedOtherwise = (pattern: string): string =>
  declarations(
    `VariableDeclaration > VariableDeclarator[id.typeAnnotation.typeAnnotation.typeName.name=/^(FC|FunctionComponent)$/][id.name!=${pattern}]`,
  );

/** component-architecture: a layer is named by its role; the public name is given by the slice or segment index. */
const logicLayerName = {
  selector: [
    componentNamedOtherwise('/LogicLayer$/'),
    String.raw`ImportDeclaration[source.value=/^\.\//] > ImportDefaultSpecifier[local.name=/View$/]`,
  ].join(', '),
  message:
    'A logic layer is `XLogicLayer` and imports its presentation as `X` — the index exports it under the public ' +
    "name: `export { default as X } from './x/x-logic-layer'`.",
};

const dataLayerName = {
  selector: componentNamedOtherwise('/(DataLayer|Provider)$/'),
  message:
    'A data layer is `XDataLayer` (a context provider `XProvider`) — the index exports it under the public name.',
};

export type UiFileKind = 'presentation' | 'logic' | 'data';

/** Files of a ui segment by role; everything else in a ui segment is presentation. */
export const uiLayerFiles: Record<Exclude<UiFileKind, 'presentation'>, string[]> = {
  logic: ['**/*-logic-layer.tsx'],
  // Context providers own state like a data layer.
  data: ['**/*-data-layer.tsx', '**/*-provider.tsx'],
};

/**
 * fsd-architecture §4: a `ui` segment holds components and their `type Props` only; `shared/ui` may also export the
 * types of its public contract.
 */
const onlyPropsTypes = {
  selector: declarations('TSTypeAliasDeclaration[id.name!=/Props$/]'),
  message:
    'Only props types (`type Props`, `type EditProps`) in a ui file — other types go to the model/ segment next to the logic using them.',
};

/**
 * `no-restricted-syntax` for a ui file. Flat config replaces the rule options per block, so every combination
 * (sliced / shared, presentation / layer file) gets the full list.
 */
export function uiRule({ shared, kind }: { shared: boolean; kind: UiFileKind }): Linter.RulesRecord {
  return {
    'no-restricted-syntax': [
      'error',
      ...jsxCallbackSelectors,
      namedPropsSelector,
      noConstants,
      noFunctions,
      noInterfacesOrEnums,
      noInlineStyles,
      ...(shared ? [] : [onlyPropsTypes]),
      ...(kind === 'presentation' ? [noHooksInPresentation] : []),
      ...(kind === 'logic' ? [noStoresOrQueriesInLogic, logicLayerName] : []),
      ...(kind === 'data' ? [dataLayerName] : []),
    ],
  };
}
