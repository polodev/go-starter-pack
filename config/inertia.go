package config

import (
	"github.com/goravel/framework/support/path"

	"goravel/app/facades"
)

// Inertia renders the admin panel with React and shadcn/ui (tutorial 34). Read by the official adapter
// github.com/goravel/inertia: the root page template, the asset version and the Vite build.
func init() {
	config := facades.Config()
	config.Add("inertia", map[string]any{
		"root_view":   path.Base("resources", "inertia", "root.gohtml"),
		"version":     "",
		"ssr":         false,
		"ssr_url":     "http://127.0.0.1:13714/render",
		"ssr_timeout": 5,
		"flash_keys":  []string{"success", "error"},
		"vite": map[string]any{
			// Absolute paths, so go test (run from tests/feature) finds the template and the build manifest too.
			"public_path": path.Public(),
			"build_dir":   "build",
			"hot_file":    path.Public("hot"),
			"dev_url":     "",
		},
	})
}
