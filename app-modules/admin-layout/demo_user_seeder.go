package adminlayout

import (
	"fmt"

	"goravel/app-modules/auth"
	rolepermission "goravel/app-modules/role-permission"
	"goravel/app/facades"
)

// Demo sign-in for trying the admin panel on your own machine: demo@starter.com with the password "secret".
// The seeder runs only when APP_ENV is local, so this well-known password never reaches a server.
const (
	DemoUserEmail    = "demo@starter.com"
	DemoUserPassword = "secret"
)

// DemoUserSeeder creates (or repairs) the demo account: verified email, the demo password and the developer
// role, so every admin screen opens. `go run . artisan db:seed --seeder=DemoUserSeeder`.
type DemoUserSeeder struct{}

func (s *DemoUserSeeder) Signature() string { return "DemoUserSeeder" }

func (s *DemoUserSeeder) Run() error {
	if facades.Config().GetString("app.env") != "local" {
		fmt.Println("DemoUserSeeder skipped: it runs only when APP_ENV=local.")
		return nil
	}
	user, taken, err := auth.CreateUser("Demo Developer", DemoUserEmail, DemoUserPassword)
	if err != nil {
		return err
	}
	if taken {
		if err := facades.Orm().Query().Where("email", DemoUserEmail).First(&user); err != nil {
			return err
		}
		if err := auth.SetPassword(&user, DemoUserPassword); err != nil {
			return err
		}
	}
	if user.EmailVerifiedAt == nil {
		if err := auth.MarkVerified(&user); err != nil {
			return err
		}
	}
	if _, err := rolepermission.Sync(); err != nil {
		return err
	}
	return rolepermission.AssignRole(user.ID, "developer")
}
