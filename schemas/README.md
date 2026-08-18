# Schemas

Esta pasta receberá os JSON Schemas Draft 2020-12.

Ordem recomendada:

```text
course.schema.json
module.schema.json
lesson.schema.json
progress.schema.json
blocks/text.schema.json
blocks/comparison.schema.json
blocks/fretboard.schema.json
blocks/practice.schema.json
```

Os schemas devem validar `course-content/demo-course.json` e ser derivados de `docs/PRODUCT_SPEC.md`. Não copie tipos TypeScript manualmente sem um teste que verifique equivalência entre runtime e compile time.
