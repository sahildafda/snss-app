import { HStack, Box, Text, Divider } from "@chakra-ui/react";

const Step = ({ number, label, active }) => (
    <HStack spacing={2}>
        <Box
            w="32px"
            h="32px"
            borderRadius="full"
            bg={active ? "brand.500" : "gray.200"}
            color={active ? "white" : "gray.500"}
            fontSize="sm"
            fontWeight="bold"
            display="flex"
            alignItems="center"
            justifyContent="center"
        >
            {number}
        </Box>
        <Text fontSize="sm" fontWeight="600">
            {label}
        </Text>
    </HStack>
);

const StepIndicator = ({ step }) => {
    return (
        <>
            <HStack justify="space-between" mb={4}>
                <Step number={1} label="Personal" active={step >= 1} />
                <Step number={2} label="Address" active={step >= 2} />
                <Step number={3} label="Security" active={step >= 3} />
            </HStack>
            <Divider mb={6} />
        </>
    );
};

export default StepIndicator;