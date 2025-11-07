package models

import "gorm.io/gorm"

// Migrate performs schema migrations for all models.
func Migrate(db *gorm.DB) error {
	return db.AutoMigrate(&User{}, &Category{}, &Expense{})
}
