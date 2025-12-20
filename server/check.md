<!-- Below are **ready-to-use POST bodies** you can paste directly into **Postman** (Body → raw → JSON) and send to:

```
http://localhost:5001/graphql
```

Each example follows the exact format you asked for:

```json
{
  "query": "..."
}
``` -->

## 📌 Queries (Read)

### 1️⃣ Get all clients (name only)

```json
{
  "query": "{ clients { id name } }"
}
```

---

### 2️⃣ Get a single client (name, email, phone)

```json
{
  "query": "{ client(id: \"CLIENT_ID_HERE\") { id name email phone } }"
}
```

---

### 3️⃣ Get all projects (name & status)

```json
{
  "query": "{ projects { id name status } }"
}
```

---

### 4️⃣ Get a single project with client details

```json
{
  "query": "{ project(id: \"PROJECT_ID_HERE\") { name description status client { name email phone } } }"
}
```

---

## ✏️ Mutations (Create / Update / Delete)

### 5️⃣ Add a new client

```json
{
  "query": "mutation { addClient(name: \"Tony Stark\", email: \"ironman@gmail.com\", phone: \"955-365-3376\") { id name email phone } }"
}
```

---

### 6️⃣ Delete a client

⚠️ This also deletes all projects linked to the client

```json
{
  "query": "mutation { deleteClient(id: \"CLIENT_ID_HERE\") { id name } }"
}
```

---

### 7️⃣ Add a new project

📌 **Status enum values**: `new`, `progress`, `completed`

```json
{
  "query": "mutation { addProject(name: \"Mobile App\", description: \"This is the project description\", status: new, clientId: \"CLIENT_ID_HERE\") { id name description status } }"
}
```

---

### 8️⃣ Update a project

```json
{
  "query": "mutation { updateProject(id: \"PROJECT_ID_HERE\", status: completed) { id name status } }"
}
```

---

### 9️⃣ Delete a project

```json
{
  "query": "mutation { deleteProject(id: \"PROJECT_ID_HERE\") { id name } }"
}
```

---

## Postman Setup Checklist

* **Method:** `POST`
* **URL:** `http://localhost:5001/graphql`
* **Headers:**

  ```
  Content-Type: application/json
  ```
* **Body:** raw → JSON

---

