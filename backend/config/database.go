package config

import (
	"log"
	"sync"

	"github.com/glebarez/sqlite"
	"gorm.io/gorm"
)

var (
	dbInstance *gorm.DB
	mu         sync.Mutex
)

// ConnectDatabase initializes a singleton Gorm DB connection backed by SQLite.
func ConnectDatabase() *gorm.DB {
	mu.Lock()
	defer mu.Unlock()

	if dbInstance != nil {
		return dbInstance
	}

	db, err := gorm.Open(sqlite.Open("expense.db"), &gorm.Config{})
	if err != nil {
		log.Fatalf("failed to connect database: %v", err)
	}

	dbInstance = db
	return dbInstance
}

// GetDB returns the existing Gorm DB instance, connecting if necessary.
func GetDB() *gorm.DB {
	if dbInstance == nil {
		return ConnectDatabase()
	}

	return dbInstance
}

// SetDatabase overrides the current DB instance. Intended for testing.
func SetDatabase(db *gorm.DB) {
	mu.Lock()
	defer mu.Unlock()
	dbInstance = db
}
