# Architecture

Frontend -> API/WebSocket -> Supervisor -> Worker registry -> services -> persistence/integrations

Frontend pages are intentionally componentized so additional worker cards and integrations can be added without redesigning the dashboard.
