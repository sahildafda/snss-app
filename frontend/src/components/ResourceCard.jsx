// components/ResourceCard.jsx
import { Box, Text } from "@chakra-ui/react";

const ResourceCard = ({ title, desc }) => {
    return (
        <Box
            bg="white"
            p={6}
            rounded="2xl"
            border="1px solid"
            borderColor="gray.100"
            _hover={{ shadow: "md" }}
            transition="0.3s"
        >
            <Text fontWeight="bold" mb={2}>
                {title}
            </Text>
            <Text color="gray.600">{desc}</Text>
        </Box>
    );
};

export default ResourceCard;