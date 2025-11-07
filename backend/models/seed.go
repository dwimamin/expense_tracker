package models

import "gorm.io/gorm"

func Seed(db *gorm.DB) error {
	defaultUser := User{Email: "demo@local", Name: "Demo User"}

	if err := db.Where(User{Email: defaultUser.Email}).Attrs(User{Name: defaultUser.Name}).FirstOrCreate(&defaultUser).Error; err != nil {
		return err
	}

	categories := []Category{
		{Name: "Food", UserID: defaultUser.ID, IsDefault: true},
		{Name: "Transport", UserID: defaultUser.ID, IsDefault: true},
		{Name: "Utilities", UserID: defaultUser.ID, IsDefault: true},
	}

	for _, cat := range categories {
		category := cat
		if err := db.Where(Category{Name: category.Name, UserID: defaultUser.ID}).Attrs(Category{IsDefault: category.IsDefault}).FirstOrCreate(&category).Error; err != nil {
			return err
		}
	}

	return nil
}
