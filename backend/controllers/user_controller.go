package controllers

import (
	"net/http"

	"github.com/gin-gonic/gin"

	"expense-backend/models"
)

type createUserRequest struct {
	Name  string `json:"name" binding:"required"`
	Email string `json:"email" binding:"required,email"`
}

func CreateUser(c *gin.Context) {
	var payload createUserRequest
	if !bindJSONOrAbort(c, &payload) {
		return
	}

	user := models.User{
		Name:  payload.Name,
		Email: payload.Email,
	}

	if err := getDB().Create(&user).Error; err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusCreated, user)
}

func ListUsers(c *gin.Context) {
	var users []models.User
	if err := getDB().Find(&users).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, users)
}
