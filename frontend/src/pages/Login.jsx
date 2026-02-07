import {
    Button,
    Input,
    Stack,
    Text,
    Checkbox,
    Flex,
    Heading,
} from "@chakra-ui/react";
import AuthLayout from "../layouts/AuthLayout";
import { Link } from "react-router-dom";
import PageTransition from "../components/PageTransition";

const Login = () => {
    return (
        <AuthLayout
            title=""
            subtitle=""
        >
            <Flex flex="1" align="center" justify="center" px={8} py={12}>
                <Stack spacing={4} minW={"100%"}>
                    <Heading size="lg" mb={2}>
                        Login
                    </Heading>
                    <Text color="gray.500" mb={6}>
                        Welcome back! Please login to your account.
                    </Text>
                    <Input placeholder="Email address" />
                    <Input placeholder="Password" type="password" />

                    <Button variant="primary" size="lg">
                        Login
                    </Button>

                    <Text textAlign="center" fontSize="sm">
                        Don’t have an account?{" "}
                        <Text
                            as={Link}
                            to="/register"
                            color="brand.500"
                            cursor="pointer"
                            display="inline"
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