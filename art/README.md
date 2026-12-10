# Mimo — art pipeline

The pet room and the 23 additional themed objects are original isometric illustrations produced with the vendored Anatomy geometry kit by Ryan (MIT; see vendor/LICENSE). https://github.com/wheresryan22/anatomy

The room generator is `build-pet-room.mjs`. Additional objects and the room are embedded as precomputed SVG path data in `index.html` for offline use; they are not tessellated per frame. Only a few contextual particles move while visible. Human wardrobe rendering was removed in v8; one-time migration credits owned human items and replaces claimed human milestones with world items.
