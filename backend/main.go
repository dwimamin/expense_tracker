package main

import (
	"log"
	"time"

	"github.com/gin-contrib/cors"
	"github.com/gin-gonic/gin"

	"expense-backend/config"
	"expense-backend/models"
	"expense-backend/routes"
)

func main() {
	db := config.ConnectDatabase()
	if db == nil {
		log.Fatal("database connection not initialized")
	}

	if err := models.Migrate(db); err != nil {
		log.Fatalf("failed to migrate database: %v", err)
	}

	if err := models.Seed(db); err != nil {
		log.Fatalf("failed to seed database: %v", err)
	}

	router := gin.Default()
	router.Use(cors.New(cors.Config{
		AllowAllOrigins:  true,
		AllowMethods:     []string{"GET", "POST", "PUT", "DELETE", "OPTIONS"},
		AllowHeaders:     []string{"Origin", "Content-Type", "Accept", "Authorization", "X-User-ID"},
		ExposeHeaders:    []string{"Content-Length"},
		AllowCredentials: true,
		MaxAge:           12 * time.Hour,
	}))

	router.GET("/health", func(c *gin.Context) {
		c.JSON(200, gin.H{"status": "ok"})
	})

	routes.Register(router)

	if err := router.Run(); err != nil {
		log.Fatalf("failed to run server: %v", err)
	}
}
