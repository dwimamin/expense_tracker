package controllers_test

import (
	"bytes"
	"encoding/json"
	"fmt"
	"net/http"
	"net/http/httptest"
	"testing"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/glebarez/sqlite"
	"github.com/stretchr/testify/require"
	"gorm.io/gorm"

	"expense-backend/config"
	"expense-backend/models"
	"expense-backend/routes"
)

type testEnv struct {
	router *gin.Engine
	db     *gorm.DB
	user   models.User
}

func setupTestEnv(t *testing.T) testEnv {
	t.Helper()

	gin.SetMode(gin.TestMode)

	db, err := gorm.Open(sqlite.Open("file::memory:?cache=shared"), &gorm.Config{})
	require.NoError(t, err)

	config.SetDatabase(db)
	require.NoError(t, models.Migrate(db))

	user := models.User{Name: "Tester", Email: fmt.Sprintf("tester-%d@example.com", time.Now().UnixNano())}
	require.NoError(t, db.Create(&user).Error)

	router := gin.Default()
	routes.Register(router)

	return testEnv{router: router, db: db, user: user}
}

func performRequest(router *gin.Engine, method, path string, body any, userID uint) *httptest.ResponseRecorder {
	var buf *bytes.Buffer
	if body != nil {
		payload, _ := json.Marshal(body)
		buf = bytes.NewBuffer(payload)
	} else {
		buf = &bytes.Buffer{}
	}

	req, _ := http.NewRequest(method, path, buf)
	req.Header.Set("Content-Type", "application/json")
	req.Header.Set("X-User-ID", fmt.Sprint(userID))

	w := httptest.NewRecorder()
	router.ServeHTTP(w, req)
	return w
}

func TestCreateAndListCategory(t *testing.T) {
	env := setupTestEnv(t)

	createPayload := map[string]any{"name": "Groceries"}
	res := performRequest(env.router, http.MethodPost, "/api/categories", createPayload, env.user.ID)
	require.Equal(t, http.StatusCreated, res.Code)

	listRes := performRequest(env.router, http.MethodGet, "/api/categories", nil, env.user.ID)
	require.Equal(t, http.StatusOK, listRes.Code)

	var categories []models.Category
	require.NoError(t, json.Unmarshal(listRes.Body.Bytes(), &categories))
	require.Len(t, categories, 1)
	require.Equal(t, "Groceries", categories[0].Name)
}

func TestCreateUpdateAndFilterExpenses(t *testing.T) {
	env := setupTestEnv(t)

	category := models.Category{Name: "Travel", UserID: env.user.ID}
	require.NoError(t, env.db.Create(&category).Error)

	createPayload := map[string]any{
		"description": "Taxi ride",
		"amount":      25.5,
		"spentAt":     "2025-11-05",
		"categoryId":  category.ID,
	}

	res := performRequest(env.router, http.MethodPost, "/api/expenses", createPayload, env.user.ID)
	require.Equal(t, http.StatusCreated, res.Code)

	updatePayload := map[string]any{
		"description": "Taxi ride home",
		"amount":      30.0,
		"spentAt":     "2025-11-05",
		"categoryId":  category.ID,
	}

	var created models.Expense
	require.NoError(t, json.Unmarshal(res.Body.Bytes(), &created))

	updateRes := performRequest(env.router, http.MethodPut, fmt.Sprintf("/api/expenses/%d", created.ID), updatePayload, env.user.ID)
	require.Equal(t, http.StatusOK, updateRes.Code)

	filterPath := "/api/expenses?startDate=2025-11-01&endDate=2025-11-30"
	listRes := performRequest(env.router, http.MethodGet, filterPath, nil, env.user.ID)
	require.Equal(t, http.StatusOK, listRes.Code)

	var expenses []models.Expense
	require.NoError(t, json.Unmarshal(listRes.Body.Bytes(), &expenses))
	require.Len(t, expenses, 1)
	require.Equal(t, "Taxi ride home", expenses[0].Description)
}
