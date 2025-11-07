package models

import (
	"time"

	"gorm.io/gorm"
)

type User struct {
	ID         uint           `gorm:"primaryKey" json:"id"`
	CreatedAt  time.Time      `json:"createdAt"`
	UpdatedAt  time.Time      `json:"updatedAt"`
	DeletedAt  gorm.DeletedAt `gorm:"index" json:"-"`
	Name       string         `gorm:"size:120;not null" json:"name"`
	Email      string         `gorm:"size:180;uniqueIndex;not null" json:"email"`
	Categories []Category     `json:"categories"`
	Expenses   []Expense      `json:"expenses"`
}
