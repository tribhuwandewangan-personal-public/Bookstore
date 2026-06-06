"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = default_1;
const schematics_1 = require("@angular-devkit/schematics");
const core_1 = require("@angular-devkit/core");
function default_1(options) {
    return (tree, _context) => {
        const name = options.name;
        const plural = options.plural || name + 's';
        const templateSource = (0, schematics_1.apply)((0, schematics_1.url)('./files'), [
            (0, schematics_1.applyTemplates)({
                ...core_1.strings,
                name,
                plural,
            }),
            (0, schematics_1.move)(`src/app/features/${core_1.strings.dasherize(name)}`),
        ]);
        return (0, schematics_1.chain)([
            (0, schematics_1.mergeWith)(templateSource),
        ]);
    };
}
