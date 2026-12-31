# Enterprise Architecture Review and Guidance Assistant

Submit a design and get a report with citations to the standards and inventory records used in the review. Start with the [example design](data/design.json). It has two conflicting retention rules, a missing telemetry declaration, and an application with no owner. Use **Run review** to see how the report handles each case.

FastAPI queues the review. Two read-only MCP tools load standards and application dependencies from local JSON files. LangGraph checks the declared controls and reconciles the design with the inventory. The React app polls for results, shows the source excerpts, and exports the report as JSON.

## Run locally

Requires Python 3.11+ and Node.js 22+. From the repository root:

```sh
python -m venv .venv
. .venv/bin/activate
python -m pip install -r requirements.lock
python -m pip install --no-deps -e .
npm --prefix frontend ci
npm --prefix frontend run build
uvicorn app.main:app --host 127.0.0.1 --port 8000
```

Open <http://127.0.0.1:8000>. FastAPI serves the built frontend and the API. To check that FastAPI is running independently of the frontend build, open the API reference at [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs).

### Frontend development

Keep FastAPI running on port 8000. In a second terminal, run these commands from the repository root:

```sh
. .venv/bin/activate
npm run dev
```

Open <http://127.0.0.1:3000>. Vite proxies `/api` to FastAPI on port 8000. Set `PORT` to choose a different Vite port or `REVIEW_PYTHON` to select another Python executable.

### Docker

If the local Uvicorn server is still running, stop it first. Both examples use host port 8000.

```sh
docker build -t architecture-review .
docker run --rm -p 127.0.0.1:8000:8000 architecture-review
```

Open <http://127.0.0.1:8000> while the container is running. The port mapping binds the service to the host's loopback interface. The image includes the built frontend and the example evidence files, so the demo runs without mounting a data directory.

## Use your own data

Export the settings below before starting the API. For the direct `uvicorn` command, you can also copy [`.env.example`](.env.example) to `.env`, fill in the settings you need, and add `--env-file .env`.

The checked-in standards and inventory are fictional. Convert your LeanIX export to the [documented schema](docs/SOURCES.md), then set `REVIEW_DATA_DIR` to the absolute path of the folder containing `standards.json` and `leanix.json`. Restart after changing the files and keep them stable while reviews run.

### Optional model explanation

The default review runs without a model key. Set `REVIEW_MODEL_URL`, `REVIEW_MODEL`, and `REVIEW_MODEL_KEY` to send the computed report and source excerpts to a compatible chat-completions endpoint for an optional explanation. The review still returns the computed report if that endpoint fails.

The checks compare declared values in the design with the loaded rules. Verify the underlying implementation separately before treating a passing report as evidence of compliance.

### Running a shared service

Run one API worker because each worker keeps its own jobs in memory. Restarting the service clears those jobs. For shared use, put the service behind an authenticated gateway.

## Checks

After installing the Python and frontend dependencies, run these commands from the repository root with `.venv` active. If Uvicorn is still running, use a second terminal.

```sh
pytest -q
npm --prefix frontend test
npm --prefix frontend run build
```

See the [architecture](docs/ARCHITECTURE.md) and [acceptance checks](docs/ACCEPTANCE.md) for the MCP, review lifecycle, and accessibility coverage.
