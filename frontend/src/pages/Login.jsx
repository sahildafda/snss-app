import {
    Button,
    Input,
    Stack,
    Text,
    Flex,
    Heading,
    useToast,
} from "@chakra-ui/react";
import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthLayout from "../layouts/AuthLayout";
import api from "../services/api";

const Login = () => {
    const toast = useToast();
    const navigate = useNavigate();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const token = localStorage.getItem("token");
        const user = localStorage.getItem("user");

        if (token && user) {
            const parsedUser = JSON.parse(user);

            if (parsedUser.role === "admin") {
                navigate("/admin/dashboard", { replace: true });
            } else {
                navigate("/user/dashboard", { replace: true });
            }
        }
    }, [navigate]);

    const handleLogin = async () => {
        if (!email || !password) {
            toast({
                title: "Missing fields",
                description: "Please enter email and password",
                status: "warning",
                duration: 3000,
                isClosable: true,
            });
            return;
        }

        try {
            setLoading(true);

            const res = await api.post("/auth/login", {
                email,
                password,
            });

            const { token, user } = res.data;

            // Save auth data
            localStorage.setItem("token", token);
            localStorage.setItem("user", JSON.stringify(user));

            toast({
                title: "Login successful",
                description: `Welcome back, ${user.name}!`,
                status: "success",
                duration: 3000,
                isClosable: true,
            });

            // Redirect based on role (BONUS)
            if (user.role === "admin") {
                navigate("/admin/dashboard");
            } else {
                navigate("/user/dashboard");
            }

        } catch (error) {
            toast({
                title: "Login failed",
                description:
                    error.response?.data?.message ||
                    "Invalid email or password",
                status: "error",
                duration: 3000,
                isClosable: true,
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <AuthLayout title="" subtitle="">
            <Flex flex="1" align="center" justify="center" px={8} py={12}>
                <Stack spacing={4} minW="100%">
                    <Heading size="lg">Login</Heading>
                    <Text color="gray.500">
                        Welcome back! Please login to your account.
                    </Text>

                    <Input
                        placeholder="Email address"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                    />

                    <Input
                        placeholder="Password"
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                    />

                    <Button
                        variant="primary"
                        size="lg"
                        onClick={handleLogin}
                        isLoading={loading}
                    >
                        Login
                    </Button>

                    <Text textAlign="center" fontSize="sm">
                        Don’t have an account?{" "}
                        <Text
                            as={Link}
                            to="/register"
                            color="brand.500"
                            display="inline"
                            cursor="pointer"
                        >
                            Register Now
                        </Text>
                    </Text>
                </Stack>
            </Flex>
        </AuthLayout>
    );
};

export default Login;