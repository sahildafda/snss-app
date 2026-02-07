import { useState } from "react";
import {
    Box,
    Stack,
    Input,
    Button,
    Checkbox,
    Text,
    HStack,
    Progress,
    useToast,
} from "@chakra-ui/react";
import { Link as RouterLink } from "react-router-dom";
import AuthLayout from "../layouts/AuthLayout";
import PageTransition from "../components/PageTransition";

const Register = () => {
    const [step, setStep] = useState(1);
    const toast = useToast();

    const [form, setForm] = useState({
        fullName: "",
        email: "",
        mobile: "",
        dob: "",
        street: "",
        city: "",
        pincode: "",
        state: "",
        password: "",
        confirmPassword: "",
        terms: false,
    });

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setForm({ ...form, [name]: type === "checkbox" ? checked : value });
    };

    const nextStep = () => {
        if (
            (step === 1 &&
                (!form.fullName || !form.email || !form.mobile || !form.dob)) ||
            (step === 2 &&
                (!form.street || !form.city || !form.pincode || !form.state))
        ) {
            return toast({
                title: "Please complete required fields",
                status: "error",
                position: "top",
            });
        }
        setStep(step + 1);
    };

    const isStep1Valid =
        form.fullName && form.email && form.mobile && form.dob;

    const isStep2Valid =
        form.street && form.city && form.pincode && form.state;

    const isStep3Valid =
        form.password &&
        form.confirmPassword &&
        form.password === form.confirmPassword;

    const submit = () => {
        if (
            !form.password ||
            form.password !== form.confirmPassword
        ) {
            return toast({
                title: "Password mismatch",
                status: "error",
                position: "top",
            });
        }

        console.log("REGISTER DATA:", form);
        toast({
            title: "Registration successful",
            status: "success",
            position: "top",
        });
    };

    return (
        <AuthLayout
            title="Create Your Account"
            subtitle="Start your journey toward healthier relationships."
        >
            <Box>
                {/* Progress */}
                <Box mb={6}>
                    <HStack justify="space-between" mb={1}>
                        <Text fontSize="sm" fontWeight="600">
                            Step {step} of 3
                        </Text>
                        <Text fontSize="sm" color="gray.500">
                            {step === 1 && "Personal Info"}
                            {step === 2 && "Address"}
                            {step === 3 && "Security"}
                        </Text>
                    </HStack>
                    <Progress
                        value={(step / 3) * 100}
                        size="sm"
                        borderRadius="full"
                        bg="teal.100"
                        sx={{
                            "& > div": {
                                background: "linear-gradient(90deg, #14e3c3, #0bbfa5)",
                                transition: "width 0.4s ease",
                            },
                        }}
                    />

                </Box>

                {/* FORM */}
                <Stack spacing={6}>
                    {step === 1 && (
                        <>
                            <Text fontWeight="600">Personal Information</Text>
                            <Stack spacing={4}>
                                <Input name="fullName" placeholder="Full Name" onChange={handleChange} value={form.fullName} />
                                <Input name="email" placeholder="Email Address" onChange={handleChange} value={form.email} />
                                <HStack>
                                    <Input name="mobile" placeholder="Mobile Number" onChange={handleChange} value={form.mobile} />
                                    <Input name="dob" type="date" placeholder="Date of Birth" onChange={handleChange} value={form.dob} />
                                </HStack>
                            </Stack>
                        </>
                    )}

                    {step === 2 && (
                        <>
                            <Text fontWeight="600">Address Details</Text>
                            <Stack spacing={4}>
                                <Input name="street" placeholder="Street Address" onChange={handleChange} value={form.street} />
                                <HStack>
                                    <Input name="city" placeholder="City" onChange={handleChange} value={form.city} />
                                    <Input name="pincode" placeholder="Pincode" onChange={handleChange} value={form.pincode} />
                                </HStack>
                                <Input name="state" placeholder="State" onChange={handleChange} value={form.state} />
                            </Stack>
                        </>
                    )}

                    {step === 3 && (
                        <>
                            <Input
                                type="password"
                                name="password"
                                placeholder="Password"
                                value={form.password}
                                onChange={handleChange}
                            />

                            <Input
                                type="password"
                                name="confirmPassword"
                                placeholder="Confirm Password"
                                value={form.confirmPassword}
                                onChange={handleChange}
                            />
                        </>
                    )}

                    {/* ACTIONS */}
                    <HStack justify="space-between" pt={2}>
                        {step > 1 ? (
                            <Button variant="solid" onClick={() => setStep(step - 1)}>
                                Back
                            </Button>
                        ) : (
                            <Box />
                        )}

                        {step < 3 ? (
                            <Button
                                variant="primary"
                                onClick={nextStep}
                                isDisabled={
                                    (step === 1 && !isStep1Valid) ||
                                    (step === 2 && !isStep2Valid)
                                }
                            >
                                Continue
                            </Button>
                        ) : (
                            <Button
                                variant="primary"
                                onClick={submit}
                                isDisabled={!isStep3Valid}
                            >
                                Register
                            </Button>
                        )}
                    </HStack>

                    {/* LOGIN LINK */}
                    <Text fontSize="sm" textAlign="center">
                        Already have an account?{" "}
                        <Text as={RouterLink} to="/login" color="brand.500" fontWeight="600">
                            Login
                        </Text>
                    </Text>
                </Stack>
            </Box>
        </AuthLayout>
    );
};

export default Register;
