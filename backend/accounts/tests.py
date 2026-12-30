from django.core.cache import cache
from rest_framework.test import APITestCase

from .models import User

ASHA = {"full_name": "Asha Rai", "email": "Asha@Example.com", "password": "blue-Kettle-42"}


class AuthTests(APITestCase):
    def setUp(self):
        cache.clear()  # forget the tries counted by the test before

    def register(self, **changes):
        return self.client.post("/api/register/", {**ASHA, **changes}, format="json")

    def login(self, email="asha@example.com", password=ASHA["password"]):
        return self.client.post("/api/login/", {"email": email, "password": password}, format="json")

    def test_register_logs_in_and_hashes_the_password(self):
        r = self.register()
        self.assertEqual(r.status_code, 201)
        self.assertEqual(r.data["user"]["email"], "asha@example.com")
        self.assertNotIn("password", r.data["user"])
        self.assertNotIn(ASHA["password"], User.objects.get().password)
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {r.data['access']}")
        self.assertEqual(self.client.get("/api/me/").data["full_name"], "Asha Rai")

    def test_bad_registrations(self):
        self.register()
        cases = [("email", ASHA["email"].upper()), ("email", "not-an-email"), ("full_name", " "),
                 ("password", "short"), ("password", "12345678901"), ("password", "password123")]
        for field, value in cases:
            changes = {"email": "new@example.com", field: value}
            with self.subTest(**changes):
                r = self.register(**changes)
                self.assertEqual((r.status_code, list(r.data)), (400, [field]))
        self.assertEqual(User.objects.count(), 1)

    def test_login(self):
        self.register()
        self.assertEqual(self.login(" ASHA@example.com").status_code, 200)
        wrong, unknown = self.login(password="nope"), self.login("nobody@example.com")
        self.assertEqual((wrong.status_code, unknown.status_code), (401, 401))
        self.assertEqual(wrong.data["detail"], unknown.data["detail"])  # does not reveal who has an account
        User.objects.update(is_active=False)
        self.assertEqual(self.login().status_code, 401)

    def test_private_page_needs_login(self):
        self.assertEqual(self.client.get("/api/me/").status_code, 401)

    def test_refresh_works_until_logout(self):
        token = {"refresh": self.register().data["refresh"]}
        self.assertIn("access", self.client.post("/api/refresh/", token).data)
        self.assertEqual(self.client.post("/api/logout/", token).status_code, 200)
        self.assertEqual(self.client.post("/api/refresh/", token).status_code, 401)

    def test_too_many_tries(self):
        codes = [self.login().status_code for _ in range(21)]
        self.assertEqual((codes[19], codes[20]), (401, 429))
