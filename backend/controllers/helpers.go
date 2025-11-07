package controllers

import (
	"errors"
	"net/http"
	"strconv"

	"github.com/gin-gonic/gin"
	"gorm.io/gorm"

	"expense-backend/config"
	"expense-backend/models"
)

var errUserNotFound = errors.New("user not found")

func getDB() *gorm.DB {
	return config.GetDB()
}

func getUserFromContext(c *gin.Context) (*models.User, error) {
	userIDHeader := c.GetHeader("X-User-ID")
	if userIDHeader == "" {
		// fallback to default demo user id 1
		userIDHeader = "1"
	}

	userID, err := strconv.Atoi(userIDHeader)
	if err != nil {
		return nil, errUserNotFound
	}

	var user models.User
	if err := getDB().First(&user, userID).Error; err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			return nil, errUserNotFound
		}

		return nil, err
	}

	return &user, nil
}

func handleUserNotFound(c *gin.Context) {
	c.JSON(http.StatusUnauthorized, gin.H{"error": "user not found or unauthorized"})
}

func bindJSONOrAbort[T any](c *gin.Context, payload *T) bool {
	if err := c.ShouldBindJSON(payload); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return false
	}
	return true
}
