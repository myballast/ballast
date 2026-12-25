# Importing requests

Ballast imports Postman collections (v2.0 and v2.1, with an optional environment
file), HAR files and cURL commands, into a scenario or into the endpoint catalog.
The rules below are the same for both destinations. The import preview and the
import report show what was kept and what was left out or changed, request by
request.

## What is never copied

- **Secrets.** A token, password, API key or cookie is replaced by a
  `{{variable}}` reference, and the import lists the environment keys to create,
  without their values. You type each value into the environment after the
  import. A secret is recognised by the environment file (`"type": "secret"`), by
  a word in its name (`token`, `password`, `secret`, `key`, `auth`, `cookie`…), by
  the shape of its value (a JWT, a known prefix such as `ghp_` or `sk-`, a long
  run of token characters), and by where it sits (an `Authorization` or `Cookie`
  header, an authentication block, a credential field of a JSON or form body, a
  query parameter). When in doubt, it is treated as a secret.
- **Cookies in HAR files and cURL commands** are removed with their values: a
  session recorded in a browser or a terminal means nothing to a load test. Send
  an `Authorization` header, or log in from the scenario. In a Postman
  collection, a `Cookie` header becomes a secret variable like any other
  credential header.
- **Credentials in an address** (`https://user:password@host/…`) are dropped. For
  `curl --user`, the request keeps `Authorization: Basic {{basic_auth}}` and the
  import tells you to create the secret holding `user:password` encoded in
  base64.
- **Headers the browser or client sets itself**: `User-Agent`, `Accept-Encoding`,
  `Referer`, `Origin`, `Sec-*` and the others listed in
  `internal/domain/collection_headers.go` are left out of HAR files and cURL
  commands. `Host` and `Content-Length` are left out of every format.
- **HAR responses** are skipped while the file is read; only their content type
  is used, to tell an API call from an image.
- **JSON bodies whose secret cannot be taken out cleanly** (a key written with a
  Unicode escape, for example) are emptied whole, and the report says so.
- **What a scenario cannot express** is left out with a note: pre-request and
  test scripts, dynamic variables such as `{{$guid}}` (they become empty),
  `form-data`, file and GraphQL bodies, Basic and OAuth2 authentication from
  Postman, requests to another host than the first one, and methods a scenario
  cannot make. cURL options with no equivalent are reported and not used; a file
  named in a cURL command (`@file`, `--cookie file`) is never opened, and a shell
  variable (`$TOKEN`) is never expanded.

## What a refusal means

When a secret value from the file would still be written into the scenario or
the catalog, the import is refused with `422`, and the message has this shape:

    invalid collection: a secret of the file would have been copied into the path of request number 3

or `… into the value of a variable`. The refusal comes from the import itself,
not from the preview: a file that previews fine can still be refused when the
scenario or the endpoints are created. Before writing anything, the import looks
for every secret value the file held in everything it is about to store: the
path, headers, query, body, request name (the label) and folder of each request,
and the values of the variables. Values of at least eight characters are looked
for; shorter ones are not, because they would match inside ordinary words.

The message says **where**, never **what**: repeating the value would put the
secret in an error message and a log. The request is named by its position in
the file's list, counting from 1, as the preview lists it (not by its position
among the requests you ticked, and not by its name, since a name can be the very
text that holds the secret).

The guard is a last resort. Most secrets are replaced or removed by the rules
above, and the report lists what was changed. It is reached when a secret value
sits where the conversion cannot turn it into a variable or remove it cleanly,
usually:

- the URL path, the request name or its folder;
- a raw body whose content type is not JSON (only JSON bodies are searched for
  secrets by key and by value);
- a value removed from somewhere else, such as a cookie value or a password in
  an address, that also appears in the request;
- a value the environment file marks as a secret that the request contains
  literally instead of through its `{{variable}}`.

## How to fix the file

1. **Find the request.** Its number is its position in the file's list as the
   preview shows it, counting from 1. Open the place the message names: the
   path, a header, the query, the body, the label or the folder.
2. **Find the value.** The message does not print it. Search the file for the
   token, password or cookie value that request carries; in a Postman
   environment file, the values marked `"type": "secret"` are the ones to look
   for first.
3. **Take it out of that place.**
   - In a **Postman** collection, replace the literal with a `{{variable}}` and
     define the variable in the collection or the environment file, with
     `"type": "secret"` in the environment file. The import then creates the
     environment key for it.
   - In any format, move the secret to a place the import converts: an
     `Authorization` header (`Authorization: Bearer <token>`, or
     `Authorization: Bearer {{token}}`), a header or query parameter named like
     a secret (`X-Api-Key`, `api_key`), or a password, secret or key field of a
     JSON or `application/x-www-form-urlencoded` body. A literal there becomes a
     secret variable; in an `Authorization` or secret-named header or query, a
     `{{variable}}` becomes a secret variable with that name.
   - If the secret is in a request name, folder or path and the request does not
     need it, remove it. Those are kept as written and cannot hold a secret.
4. **Import again**, then create the secrets the import lists in the environment
   the run will use, under the same keys.
