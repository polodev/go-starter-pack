package routes

import (
	"goravel/app/facades"
)

// Web holds app-wide web routes; pages live in their modules (app-modules/*/module.go).
func Web() {
	facades.Route().Static("public", "./public")
	// The admin's compiled React code and styles (npm run build writes them; vite.config.ts uses base /build/).
	facades.Route().Static("build", "./public/build")
}
