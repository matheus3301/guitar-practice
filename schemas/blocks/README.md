# Schemas de blocos

As 17 definições discriminadas do catálogo MVP vivem em `$defs` de
`../course.schema.json`. Mantê-las no schema raiz permite validar o pacote com uma
única compilação Ajv, sem resolução de arquivos em imports por URL. Este diretório
é reservado para extração em arquivos individuais quando houver autoria modular.
