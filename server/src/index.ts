import { ApolloServer } from '@apollo/server';
import { startStandaloneServer } from '@apollo/server/standalone';

const typeDefs = `#graphql
  enum QuestionType {
    TEXT
    MULTIPLE_CHOICE
    CHECKBOX
    DATE
  }

  type Question {
    id: ID!
    type: QuestionType!
    text: String!
    options: [String!]
  }

  type Form {
    id: ID!
    title: String!
    description: String
    questions: [Question!]!
  }

  type Answer {
    questionId: ID!
    value: String!
  }

  type Response {
    id: ID!
    formId: ID!
    answers: [Answer!]!
  }

  input QuestionInput {
    type: QuestionType!
    text: String!
    options: [String!]
  }

  input AnswerInput {
    questionId: ID!
    value: String!
  }

  type Query {
    forms: [Form!]!
    form(id: ID!): Form
    responses(formId: ID!): [Response!]!
  }

  type Mutation {
    createForm(title: String!, description: String, questions: [QuestionInput!]): Form!
    submitResponse(formId: ID!, answers: [AnswerInput!]): Response!
  }
`;

interface DBQuestion { id: string; type: string; text: string; options?: string[]; }
interface DBForm { id: string; title: string; description?: string; questions: DBQuestion[]; }
interface DBAnswer { questionId: string; value: string; }
interface DBResponse { id: string; formId: string; answers: DBAnswer[]; }

const forms: DBForm[] = [];
const responses: DBResponse[] = [];

const resolvers = {
  Query: {
    forms: () => forms,
    form: (_: any, { id }: { id: string }) => forms.find(f => f.id === id) || null,
    responses: (_: any, { formId }: { formId: string }) => responses.filter(r => r.formId === formId),
  },
  Mutation: {
    createForm: (_: any, { title, description, questions }: { title: string; description?: string; questions?: any[] }) => {
      const newForm: DBForm = {
        id: String(forms.length + 1),
        title,
        description,
        questions: (questions || []).map((q, idx) => ({
          id: String(idx + 1),
          type: q.type,
          text: q.text,
          options: q.options || []
        }))
      };
      forms.push(newForm);
      return newForm;
    },
    submitResponse: (_: any, { formId, answers }: { formId: string; answers: DBAnswer[] }) => {
      const newResponse: DBResponse = {
        id: String(responses.length + 1),
        formId,
        answers
      };
      responses.push(newResponse);
      return newResponse;
    }
  }
};

const server = new ApolloServer({ typeDefs, resolvers });

const { url } = await startStandaloneServer(server, {
  listen: { port: 4000 },
});

console.log(`🚀 Бэкенд успешно запущен на: ${url}`);