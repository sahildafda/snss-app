// admin/components/StatsCards.jsx
import { SimpleGrid, Box, Text, HStack } from "@chakra-ui/react";

const StatCard = ({ label, value, hint }) => (
    <Box bg="white" p={5} rounded="md" border="1px solid" borderColor="gray.100">
        <Text fontSize="sm" color="gray.500">
            {label}
        </Text>
        <Text fontSize="2xl" fontWeight="bold">
            {value}
        </Text>
        {hint && (
            <Text fontSize="xs" color="brand.600">
                {hint}
            </Text>
        )}
    </Box>
);

const StatsCards = () => {
    return (
        <SimpleGrid columns={{ base: 1, md: 2 }} spacing={4}>
            <StatCard label="Total Requests" value="128" hint="↑ 12% this month" />
            <StatCard label="Pending Today" value="12" hint="Requires attention" />
        </SimpleGrid>
    );
};

export default StatsCards;