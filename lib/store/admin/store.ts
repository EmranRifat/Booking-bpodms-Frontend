
import { AdminState } from "./types";

export const initialAdminState: AdminState = {
  users:[],
  posts:[],
  orders:[],
  error: '',
  loading: false,
  sidebar: false,
  sidebar_floating: false,
  user: {
    id: "",
    uuid: "",
    authenticated: false,
    name: "",
    user_type: 1,
    email: "",
    email_verified: false,
    phone: "",
    phone_verified: false,
    email_verified_at: "",
    created_at: "",
    updated_at: "",
  },
  token: "",
  authenticated: false,
}



// export class AdminStore {
//   private state: AdminState;

//   constructor(initialState: AdminState) {
//     this.state = initialState;
//   }



// dispatch (action: AdminActions):AdminState {
 
//   switch (action.type) {
   
//     case SET_USER_TOKEN:
//       return {
//         ...this.state,
//         token: action.payload.token,
//       };
//     case AUTHENTICATE_USER:
//       return {
//         ...this.state,
//         authenticated: action.payload.authenticated,
//       };
//     case SET_USER:
//       return {
//         ...this.state,
//         user: action.payload.user,
//       };
//     case SET_USERS:
//       return {
//         ...this.state,
//         users: action.payload.users,
//       };

//     case SET_POSTS:
//       return {
//         ...this.state,
//         posts: action.payload.posts,
//       };
   
//       case SET_ORDERS:
//       return {
//         ...this.state,
//         orders: action.payload.orders,
//       };


//     case LOGOUT_USER:
//       return {
//         ...this.state,
//         authenticated: false,
//         user: {
//           id: "",
//           name: "",
//           email: "",
//           email_verified: false,
//           phone: "",
//           phone_verified: false,
//           nid_front_page: "",
//           nid_back_page: "",
//           email_verified_at: "",
//           created_at: "",
//           updated_at: "",
//         },
//       };
//     case TOGGLE_SIDEBAR:
//       return {
//         ...this.state,
//         error: "",
//         loading: false,
//         sidebar: !this.state.sidebar,
//       };

//     case TOGGLE_SIDEBAR_FLOATING:
//       return {
//         ...this.state,
//         error: "",
//         loading: false,
//         sidebar_floating: !this.state.sidebar_floating,
//       };


//     default:
//       return {
//         ...this.state,
//       }
//   }
// }
//   getState(): AdminState {
//     return this.state;
//   }

// }
