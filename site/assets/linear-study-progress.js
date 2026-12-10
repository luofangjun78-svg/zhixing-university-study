(() => {
  "use strict";
  const aliases = Object.freeze({
    "matrix-intro":"la-echelon", "matrix-arithmetic":"la-matrix-operations", "matrix-transpose":"la-matrix-types",
    "matrix-inverse":"la-matrix-inverse", "matrix-blocks":"la-matrix-blocks", "matrix-elementary":"la-matrix-inverse",
    "det-small":"la-determinant-definition", "det-permutations":"la-determinant-definition",
    "det-definition":"la-determinant-definition", "det-properties":"la-determinant-operations",
    "det-cofactor":"la-cofactors", "det-laplace":"la-cofactors", "cramer":"la-cramer",
    "rank-by-minors":"la-minors-rank", "matrix-rank":"la-rank", "vector-rank":"la-rank",
    "geometry-vector":"la-spatial-vectors", "geometry-products":"la-vector-products",
    "geometry-plane":"la-space-geometry", "geometry-line":"la-space-geometry",
    "vector-combination":"la-vector-space", "vector-independence":"la-vector-space", "vector-criteria":"la-basis-coordinates",
    "vector-space":"la-vector-space", "space-axioms":"la-vector-space", "vector-basis":"la-basis-coordinates",
    "vector-coordinates":"la-basis-coordinates", "space-coordinate-change":"la-basis-coordinates",
    "system-gauss":"la-gauss", "system-homogeneous":"la-nullspace", "system-general":"la-systems-solution",
    "system-consistency":"la-systems-solution", "eigen-definition":"la-eigenvalues",
    "eigen-similarity":"la-similarity", "eigen-diagonal":"la-diagonalization", "eigen-symmetric":"la-spectral-theorem",
    "inner-product":"la-vector-products", "projection":"la-orthogonal-projection",
    "gram-schmidt":"la-gram-schmidt", "orthogonal-matrices":"la-spectral-theorem", "space-gram":"la-gram-schmidt",
    "quadratic-matrix":"la-quadratic-matrix", "quadratic-reduction":"la-quadratic-standard",
    "quadratic-inertia":"la-quadratic-standard", "quadratic-positive":"la-definiteness",
    "space-transform":"la-linear-transform", "linear-map":"la-linear-transform", "space-isomorphism":"la-linear-transform",
    "least-squares":"la-least-squares", "svd":"la-svd",
    "surface-equations":"la-space-geometry", "surface-quadrics":"la-space-geometry", "surface-curves":"la-space-geometry"
  });
  function lessonId(id) {
    return typeof id === "string" ? (Object.hasOwn(aliases, id) ? aliases[id] : id) : null;
  }
  function migrate(state) {
    if (!state || typeof state !== "object" || Array.isArray(state)) return state;
    if ("complete" in state && !("completed" in state)) return state;
    const complete = { ...state.complete };
    for (const [key, value] of Object.entries(state.completed || {})) {
      if (value === true && Object.hasOwn(aliases, key) && !Object.hasOwn(complete, aliases[key])) complete[aliases[key]] = true;
    }
    return {
      ...state,
      complete,
      lastLesson: lessonId(state.lastLesson || state.recent),
      attempts: state.attempts || [],
      review: state.review || {},
    };
  }
  window.LinearStudyProgress = { aliases, lessonId, migrate };
})();
