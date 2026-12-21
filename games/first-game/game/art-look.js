import { pack as base } from './look-packs/ink-and-paper/look.mjs';
import { painters } from './look-packs/ink-and-paper/look/room-management.mjs';
import { createLook, methods, role } from './look-packs/_shared/look/index.mjs';
import { createContentBindings } from './look-packs/_shared/look/content.mjs';
import { createPresentation } from './look-packs/_shared/look/presentation.mjs';
import { roomRoles } from './look-roles.mjs';
import topic from './data/content.json' with { type: 'json' };
const pack = { ...base };
for (const method of methods) {
  pack[method] = { ...base[method], roles: { ...base[method].roles } };
  const overlays = { 'room-readout': 'readout', 'room-label': 'label' };
  for (const [id, states] of Object.entries(roomRoles[method])) {
    const paint = painters[method]?.[id] ?? base[method].roles[overlays[id] ?? id]?.paint;
    if (!paint) throw new Error('Missing room look role: ' + method + '/' + id);
    pack[method].roles[id] = role(paint, states);
  }
}
export const content = createContentBindings(topic, { required: ["station-0","station-1","station-2","guest-0","guest-1","guest-2","crew"] });
export const presentation = createPresentation(content, { motion: {"fastMs":125,"actionMs":440,"idleMs":2800,"ease":"cubic-bezier(.22,.75,.27,1)","direction":"Let the stamp land sharply and the wet edge dry in place."} }, pack.presentation);
export const look = createLook(pack, { content });
