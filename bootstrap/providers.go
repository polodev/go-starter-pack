package bootstrap

import (
	"github.com/goravel/anthropic"
	"github.com/goravel/framework/ai"
	"github.com/goravel/framework/auth"
	"github.com/goravel/framework/cache"
	"github.com/goravel/framework/contracts/foundation"
	"github.com/goravel/framework/crypt"
	"github.com/goravel/framework/database"
	"github.com/goravel/framework/event"
	"github.com/goravel/framework/filesystem"
	"github.com/goravel/framework/grpc"
	"github.com/goravel/framework/hash"
	"github.com/goravel/framework/http"
	"github.com/goravel/framework/log"
	"github.com/goravel/framework/mail"
	"github.com/goravel/framework/queue"
	"github.com/goravel/framework/route"
	"github.com/goravel/framework/schedule"
	"github.com/goravel/framework/session"
	"github.com/goravel/framework/telemetry"
	"github.com/goravel/framework/testing"
	"github.com/goravel/framework/translation"
	"github.com/goravel/framework/validation"
	"github.com/goravel/framework/view"
	"github.com/goravel/gemini"
	"github.com/goravel/gin"
	goravelinertia "github.com/goravel/inertia"
	"github.com/goravel/minio"
	"github.com/goravel/mysql"
	"github.com/goravel/openai"
	"github.com/goravel/postgres"
)

func Providers() []foundation.ServiceProvider {
	return []foundation.ServiceProvider{
		&log.ServiceProvider{},
		&cache.ServiceProvider{},
		&hash.ServiceProvider{},
		&http.ServiceProvider{},
		&session.ServiceProvider{},
		&filesystem.ServiceProvider{},
		&validation.ServiceProvider{},
		&view.ServiceProvider{},
		&route.ServiceProvider{},
		&gin.ServiceProvider{},
		&ai.ServiceProvider{},
		&openai.ServiceProvider{},
		&database.ServiceProvider{},
		&postgres.ServiceProvider{},
		&auth.ServiceProvider{},
		&crypt.ServiceProvider{},
		&queue.ServiceProvider{},
		&event.ServiceProvider{},
		&grpc.ServiceProvider{},
		&translation.ServiceProvider{},
		&mail.ServiceProvider{},
		&schedule.ServiceProvider{},
		&telemetry.ServiceProvider{},
		&testing.ServiceProvider{},
		&mysql.ServiceProvider{},
		&minio.ServiceProvider{},
		&anthropic.ServiceProvider{},
		&gemini.ServiceProvider{},
		// Inertia (React + shadcn/ui) for the admin panel; configured in config/inertia.go.
		&goravelinertia.ServiceProvider{},
	}
}
