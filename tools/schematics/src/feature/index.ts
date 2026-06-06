import {
  Rule,
  SchematicContext,
  Tree,
  apply,
  url,
  applyTemplates,
  move,
  chain,
  mergeWith,
} from '@angular-devkit/schematics';
import { strings } from '@angular-devkit/core';

export default function(options: any): Rule {
  return (tree: Tree, _context: SchematicContext) => {
    const name = options.name;
    const plural = options.plural || name + 's';

    const templateSource = apply(url('./files'), [
      applyTemplates({
        ...strings,
        name,
        plural,
      }),
      move(`src/app/features/${strings.dasherize(name)}`),
    ]);

    return chain([
      mergeWith(templateSource),
    ]);
  };
}
