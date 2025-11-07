package models

import (
	"time"

	"gorm.io/gorm"
)

type Category struct {
	ID        uint           `gorm:"primaryKey" json:"id"`
	CreatedAt time.Time      `json:"createdAt"`
	UpdatedAt time.Time      `json:"updatedAt"`
	DeletedAt gorm.DeletedAt `gorm:"index" json:"-"`
	Name      string         `gorm:"size:120;not null" json:"name"`
	UserID    uint           `gorm:"not null" json:"userId"`
	User      *User          `json:"user,omitempty"`
	Expenses  []Expense      `json:"expenses"`
	IsDefault bool           `gorm:"default:false" json:"isDefault"`
}
